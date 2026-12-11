import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, IsNull, Repository } from "typeorm";

import { InventoryLine } from "../inventory/entities/inventory-line.entity";
import { InventorySessionStatus } from "../inventory/entities/inventory-session.entity";
import { Location } from "../locations/entities/location.entity";
import { LocationsService } from "../locations/locations.service";
import { RestockRequest } from "../stock/entities/restock-request.entity";
import { StockLevel } from "../stock/entities/stock-level.entity";
import { StockMovement } from "../stock/entities/stock-movement.entity";
import { User } from "../users/entities/user.entity";

import type { CreateVehicleDto } from "./dto/create-vehicle.dto";
import type { ReplaceVehicleDto } from "./dto/replace-vehicle.dto";
import { UpdateVehicleDto } from "./dto/update-vehicle.dto";
import { Vehicle } from "./entities/vehicle.entity";

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle)
    private readonly repository: Repository<Vehicle>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly locationsService: LocationsService,
  ) {}

  /** Archived (replaced) vehicles are left out unless asked for, so nobody books or assigns them by mistake. */
  findAll(branchId?: string | null, includeArchived = false): Promise<Vehicle[]> {
    const where: Record<string, unknown> = branchId ? { branchId } : {};
    if (!includeArchived) where.archivedAt = IsNull();
    return this.repository.find({ where, order: { licensePlate: "ASC" } });
  }

  /**
   * Follows "Fahrzeug ersetzen" to the active vehicle: bookings that still name a replaced vehicle
   * (e.g. synced later from an offline device) land on its successor instead of the archive.
   */
  async resolveActive(vehicle: Vehicle): Promise<Vehicle> {
    let current = vehicle;
    const seen = new Set<string>([current.id]);
    while (current.archivedAt && current.replacedByVehicleId && !seen.has(current.replacedByVehicleId)) {
      const next = await this.repository.findOne({ where: { id: current.replacedByVehicleId } });
      if (!next) break;
      seen.add(next.id);
      current = next;
    }
    return current;
  }

  /** All vehicles this vehicle replaced, directly or over several replacements, newest first. */
  async findPredecessorIds(vehicleId: string): Promise<string[]> {
    const result: string[] = [];
    let frontier = [vehicleId];
    while (frontier.length > 0) {
      const previous = await this.repository.find({ where: { replacedByVehicleId: In(frontier) }, select: { id: true } });
      frontier = previous.map((entry) => entry.id).filter((id) => id !== vehicleId && !result.includes(id));
      result.push(...frontier);
    }
    return result;
  }

  findOne(id: string, branchId?: string | null): Promise<Vehicle | null> {
    const where: Record<string, unknown> = { id };
    if (branchId) where.branchId = branchId;
    return this.repository.findOne({ where });
  }

  async create(data: Pick<CreateVehicleDto, "licensePlate" | "description">, branchId?: string | null): Promise<Vehicle> {
    const where = branchId ? { licensePlate: data.licensePlate, branchId } : { licensePlate: data.licensePlate };
    const exists = await this.repository.findOne({ where });
    if (exists) {
      throw new BadRequestException("Kennzeichen bereits vergeben");
    }
    const entity = this.repository.create({ ...data, branchId: branchId ?? null });
    const saved = await this.repository.save(entity);
    await this.locationsService.ensureVehicleLocation(saved);
    return saved;
  }

  async update(id: string, data: UpdateVehicleDto, branchId?: string | null): Promise<Vehicle> {
    const where: Record<string, unknown> = { id };
    if (branchId) where.branchId = branchId;
    const entity = await this.repository.findOne({ where });
    if (!entity) throw new NotFoundException("Vehicle not found");
    if (entity.archivedAt) {
      // Its plate is what the old inventories show; changing it would rewrite them.
      throw new BadRequestException("Archivierte Fahrzeuge können nicht bearbeitet werden.");
    }
    if (data.licensePlate !== undefined) entity.licensePlate = data.licensePlate;
    if (data.description !== undefined) entity.description = data.description;
    const saved = await this.repository.save(entity);
    await this.locationsService.ensureVehicleLocation(saved);
    return saved;
  }

  async remove(id: string, branchId?: string | null): Promise<void> {
    if (branchId) {
      const entity = await this.repository.findOne({ where: { id, branchId } });
      if (!entity) throw new NotFoundException("Vehicle not found");
    }
    // users.vehicleId hat KEIN DB-Constraint auf vehicles.id (nur eine lose
    // UUID-Spalte) - ohne diese Bereinigung bliebe ein zuvor zugewiesener
    // Techniker nach dem Loeschen des Fahrzeugs mit einer verwaisten
    // vehicleId stehen, die ins Leere zeigt.
    await this.repository.manager.transaction(async (manager) => {
      await manager.update(User, { vehicleId: id }, { vehicleId: null });
      await manager.delete(Vehicle, id);
    });
  }

  /**
   * "Fahrzeug ersetzen": creates the new vehicle in the old vehicle's branch, moves all stock, target
   * quantities and open restock requests to it, assigns the old vehicle's technicians to it and
   * archives the old vehicle. Inventories stay with the old vehicle. Every moved quantity is recorded
   * as a pair of ADJUSTMENT movements (out of the old, into the new vehicle), so it shows in the
   * movement history without counting as consumption.
   */
  async replace(
    oldVehicleId: string,
    data: ReplaceVehicleDto,
    branchId: string | null | undefined,
    actorUserId: string | null,
  ): Promise<{ vehicle: Vehicle; archived: Vehicle; movedPositions: number; movedQuantity: number; reassignedUsers: number }> {
    const where: Record<string, unknown> = { id: oldVehicleId };
    if (branchId) where.branchId = branchId;
    const oldVehicle = await this.repository.findOne({ where });
    if (!oldVehicle) throw new NotFoundException("Fahrzeug nicht gefunden");
    if (oldVehicle.archivedAt) {
      throw new BadRequestException("Dieses Fahrzeug wurde bereits ersetzt.");
    }

    const licensePlate = data.licensePlate.trim().toUpperCase();
    const description = data.description.trim();
    const duplicate = await this.repository.findOne({ where: { licensePlate, branchId: oldVehicle.branchId ?? IsNull() } });
    if (duplicate) {
      throw new BadRequestException(
        duplicate.archivedAt
          ? "Kennzeichen gehört zu einem archivierten Fahrzeug und kann nicht erneut vergeben werden."
          : "Kennzeichen bereits vergeben",
      );
    }

    // Unbooked counts would be booked onto the archived vehicle later; book or reopen them first.
    const openLines = await this.repository.manager.getRepository(InventoryLine).find({
      where: {
        vehicle: { id: oldVehicle.id },
        session: { status: In([InventorySessionStatus.DRAFT, InventorySessionStatus.SUBMITTED]) },
      },
      relations: { session: true },
    });
    const unbooked = openLines.filter((line) => line.countedQuantity - line.expectedQuantity - (line.bookedDelta ?? 0) !== 0);
    if (unbooked.length > 0) {
      const sessionNames = [...new Set(unbooked.map((line) => line.session?.name).filter(Boolean))].join(", ");
      throw new ConflictException(
        `Für ${oldVehicle.licensePlate} gibt es noch ${unbooked.length} nicht gebuchte Inventur-Position(en)` +
          (sessionNames ? ` (${sessionNames})` : "") +
          ". Bitte zuerst buchen, dann das Fahrzeug ersetzen.",
      );
    }

    const result = await this.repository.manager.transaction(async (manager) => {
      const newVehicle = await manager.save(
        manager.create(Vehicle, { licensePlate, description, branchId: oldVehicle.branchId ?? null }),
      );
      const newLocation = await manager.save(
        manager.create(Location, {
          type: "VEHICLE",
          code: licensePlate,
          name: description || null,
          vehicle: newVehicle,
          branchId: newVehicle.branchId ?? null,
        }),
      );

      const levels = await manager.find(StockLevel, {
        where: { vehicle: { id: oldVehicle.id } },
        relations: { item: true },
      });
      const now = new Date();
      const note = `Fahrzeugwechsel ${oldVehicle.licensePlate} → ${licensePlate}`;
      const actor = actorUserId ? ({ id: actorUserId } as User) : null;
      const oldLocation = await manager.findOne(Location, { where: { vehicle: { id: oldVehicle.id } } });
      const movements: StockMovement[] = [];
      for (const level of levels) {
        if (!level.item || level.quantity === 0) continue;
        movements.push(
          manager.create(StockMovement, {
            item: level.item, vehicle: oldVehicle, location: oldLocation ?? null, user: actor,
            type: "ADJUSTMENT", quantity: -level.quantity, note, source: "Fahrzeugwechsel", occurredAt: now,
          }),
          manager.create(StockMovement, {
            item: level.item, vehicle: newVehicle, location: newLocation, user: actor,
            type: "ADJUSTMENT", quantity: level.quantity, note, source: "Fahrzeugwechsel", occurredAt: now,
          }),
        );
      }
      if (movements.length > 0) await manager.save(movements);

      // Moving the rows (instead of copying) keeps target quantities and the link of open restock requests.
      await manager.createQueryBuilder().update(StockLevel)
        .set({ vehicle: { id: newVehicle.id }, location: { id: newLocation.id } })
        .where("vehicleId = :id", { id: oldVehicle.id })
        .execute();
      // restock_requests.location is the warehouse to pick from, not the vehicle: leave it alone.
      await manager.createQueryBuilder().update(RestockRequest)
        .set({ vehicle: { id: newVehicle.id } })
        .where("vehicleId = :id", { id: oldVehicle.id })
        .execute();

      const reassigned = await manager.update(User, { vehicleId: oldVehicle.id }, { vehicleId: newVehicle.id });

      oldVehicle.archivedAt = now;
      oldVehicle.replacedByVehicleId = newVehicle.id;
      const archived = await manager.save(oldVehicle);

      return {
        vehicle: newVehicle,
        archived,
        movedPositions: levels.length,
        movedQuantity: levels.reduce((sum, level) => sum + Math.max(level.quantity, 0), 0),
        reassignedUsers: reassigned.affected ?? 0,
      };
    });
    return result;
  }
}
