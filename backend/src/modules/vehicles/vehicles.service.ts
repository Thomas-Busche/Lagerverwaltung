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
import type { RetireVehicleDto } from "./dto/retire-vehicle.dto";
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
  async findAll(branchId?: string | null, includeArchived = false): Promise<Vehicle[]> {
    const where: Record<string, unknown> = branchId ? { branchId } : {};
    if (!includeArchived) where.archivedAt = IsNull();
    const vehicles = await this.repository.find({ where, order: { licensePlate: "ASC" } });
    for (const vehicle of vehicles.filter((entry) => entry.archivedAt)) {
      Object.assign(vehicle, await this.retentionOf(vehicle));
    }
    return vehicles;
  }

  /**
   * Archived vehicles keep their inventories and bookings for the statutory 10 years (HGB/GoBD),
   * counted from the vehicle's last booking, inventory or archiving, whichever is latest.
   */
  async retentionOf(vehicle: Vehicle): Promise<{ lastActivityAt: Date; purgeableAt: Date }> {
    const rows = await this.repository.manager.query<Array<{ lastActivityAt: Date | string | null }>>(
      `SELECT GREATEST(
          COALESCE((SELECT MAX(occurredAt) FROM stock_movements WHERE vehicleId = ?), '1970-01-01'),
          COALESCE((SELECT MAX(COALESCE(s.finalizedAt, s.completedAt, s.startedAt)) FROM inventory_sessions s
                     WHERE s.id IN (SELECT sessionId FROM inventory_lines WHERE vehicleId = ?)
                        OR s.id IN (SELECT sessionId FROM inventory_vehicle_status WHERE vehicleId = ?)), '1970-01-01')
        ) AS lastActivityAt`,
      [vehicle.id, vehicle.id, vehicle.id],
    );
    const fromData = rows[0]?.lastActivityAt ? new Date(rows[0].lastActivityAt) : new Date(0);
    const archivedAt = vehicle.archivedAt ? new Date(vehicle.archivedAt) : new Date();
    const lastActivityAt = fromData > archivedAt ? fromData : archivedAt;
    const purgeableAt = new Date(lastActivityAt);
    purgeableAt.setFullYear(purgeableAt.getFullYear() + VehiclesService.RETENTION_YEARS);
    return { lastActivityAt, purgeableAt };
  }

  static readonly RETENTION_YEARS = 10;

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
    await this.assertPlateFree(data.licensePlate, branchId ?? null);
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
    if (data.licensePlate !== undefined && data.licensePlate !== entity.licensePlate) {
      await this.assertPlateFree(data.licensePlate, entity.branchId, entity.id);
    }
    if (data.licensePlate !== undefined) entity.licensePlate = data.licensePlate;
    if (data.description !== undefined) entity.description = data.description;
    const saved = await this.repository.save(entity);
    await this.locationsService.ensureVehicleLocation(saved);
    return saved;
  }

  async remove(id: string, branchId?: string | null): Promise<void> {
    const where: Record<string, unknown> = { id };
    if (branchId) where.branchId = branchId;
    const entity = await this.repository.findOne({ where });
    if (!entity) throw new NotFoundException("Vehicle not found");
    if (entity.archivedAt) {
      await this.purgeArchived(entity);
      return;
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
   * "Endgültig löschen" for an archived vehicle, only once the retention period has passed. Its
   * inventory lines and bookings go with it, instead of being left behind without a vehicle (the
   * FKs would set them to NULL, which turns vehicle counts into seemingly warehouse lines).
   */
  private async purgeArchived(vehicle: Vehicle): Promise<void> {
    const { purgeableAt } = await this.retentionOf(vehicle);
    if (purgeableAt.getTime() > Date.now()) {
      throw new BadRequestException(
        `Archivierte Fahrzeuge müssen ${VehiclesService.RETENTION_YEARS} Jahre aufbewahrt werden. ` +
          `${vehicle.licensePlate} kann ab ${purgeableAt.toLocaleDateString("de-DE")} gelöscht werden.`,
      );
    }
    await this.repository.manager.transaction(async (manager) => {
      await manager.query("DELETE FROM inventory_lines WHERE vehicleId = ?", [vehicle.id]);
      await manager.query("DELETE FROM inventory_vehicle_status WHERE vehicleId = ?", [vehicle.id]);
      await manager.query("DELETE FROM stock_movements WHERE vehicleId = ?", [vehicle.id]);
      await manager.update(Vehicle, { replacedByVehicleId: vehicle.id }, { replacedByVehicleId: null });
      await manager.update(User, { vehicleId: vehicle.id }, { vehicleId: null });
      // stock levels, restock requests and the vehicle location go by FK cascade
      await manager.delete(Vehicle, vehicle.id);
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
    await this.assertPlateFree(licensePlate, oldVehicle.branchId);
    await this.assertNoUnbookedInventory(oldVehicle, "ersetzen");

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

  /**
   * "Fahrzeug stilllegen": archives a vehicle without a successor, e.g. when a technician leaves.
   * The remaining parts either go back to a warehouse (each item to its storage place if that lies
   * in the chosen warehouse, otherwise to the warehouse itself) or stay on the archived vehicle.
   * Either way target quantities drop to 0 and open restock requests are removed, so no new
   * shortages appear for a vehicle nobody drives. Inventories stay with the vehicle.
   */
  async retire(
    vehicleId: string,
    data: RetireVehicleDto,
    branchId: string | null | undefined,
    actorUserId: string | null,
  ): Promise<{ archived: Vehicle; returnedPositions: number; returnedQuantity: number; keptQuantity: number; cancelledRequests: number; unassignedUsers: number }> {
    const where: Record<string, unknown> = { id: vehicleId };
    if (branchId) where.branchId = branchId;
    const vehicle = await this.repository.findOne({ where });
    if (!vehicle) throw new NotFoundException("Fahrzeug nicht gefunden");
    if (vehicle.archivedAt) {
      throw new BadRequestException("Dieses Fahrzeug ist bereits stillgelegt.");
    }
    await this.assertNoUnbookedInventory(vehicle, "stilllegen");

    const returnToWarehouse = data.stockHandling === "RETURN_TO_WAREHOUSE";
    let warehouse: Location | null = null;
    let warehouseAreaIds = new Set<string>();
    if (returnToWarehouse) {
      warehouse = await this.repository.manager.findOne(Location, { where: { id: data.warehouseLocationId ?? "" } });
      if (!warehouse || warehouse.type === "VEHICLE" || (warehouse.branchId ?? null) !== (vehicle.branchId ?? null)) {
        throw new BadRequestException("Bitte ein Lager dieser Niederlassung wählen, in das die Teile zurückgehen.");
      }
      warehouseAreaIds = new Set(await this.locationsService.getDescendantLocationIds(warehouse.id, vehicle.branchId));
    }

    return this.repository.manager.transaction(async (manager) => {
      const levels = await manager.find(StockLevel, {
        where: { vehicle: { id: vehicle.id } },
        relations: { item: { storageLocation: true } },
      });
      const vehicleLocation = await manager.findOne(Location, { where: { vehicle: { id: vehicle.id } } });
      const now = new Date();
      const actor = actorUserId ? ({ id: actorUserId } as User) : null;
      const note = (data.note?.trim() || `Fahrzeug ${vehicle.licensePlate} stillgelegt`).slice(0, 255);
      let returnedPositions = 0;
      let returnedQuantity = 0;
      let keptQuantity = 0;

      // Nobody restocks a retired vehicle: drop its open requests (the dashboard lists cancelled ones too).
      const cancelled = await manager.createQueryBuilder().delete().from(RestockRequest)
        .where("vehicleId = :id AND status != :fulfilled", { id: vehicle.id, fulfilled: "FULFILLED" })
        .execute();

      for (const level of levels) {
        if (!level.item) continue;
        if (!returnToWarehouse || !warehouse || level.quantity <= 0) {
          keptQuantity += Math.max(level.quantity, 0);
          if (level.quantity === 0) {
            await manager.remove(level);
          } else if (level.targetQuantity !== 0) {
            level.targetQuantity = 0;
            await manager.save(level);
          }
          continue;
        }

        const storage = level.item.storageLocation;
        const target = storage && warehouseAreaIds.has(storage.id) ? storage : warehouse;
        const quantity = level.quantity;
        await manager.save([
          manager.create(StockMovement, {
            item: level.item, vehicle, location: vehicleLocation ?? null, user: actor,
            type: "ADJUSTMENT", quantity: -quantity, note, source: "Fahrzeug stillgelegt", occurredAt: now,
          }),
          manager.create(StockMovement, {
            item: level.item, vehicle: null, location: target, user: actor,
            type: "ADJUSTMENT", quantity, note, source: "Fahrzeug stillgelegt", occurredAt: now,
          }),
        ]);
        const warehouseLevel = await manager.findOne(StockLevel, {
          where: { item: { id: level.item.id }, location: { id: target.id } },
        });
        if (warehouseLevel) {
          await manager.increment(StockLevel, { id: warehouseLevel.id }, "quantity", quantity);
        } else {
          await manager.save(
            manager.create(StockLevel, { item: level.item, vehicle: null, location: target, quantity, targetQuantity: 0 }),
          );
        }
        await manager.remove(level);
        returnedPositions += 1;
        returnedQuantity += quantity;
      }

      const unassigned = await manager.update(User, { vehicleId: vehicle.id }, { vehicleId: null });

      vehicle.archivedAt = now;
      vehicle.replacedByVehicleId = null;
      const archived = await manager.save(vehicle);

      return {
        archived,
        returnedPositions,
        returnedQuantity,
        keptQuantity,
        cancelledRequests: cancelled.affected ?? 0,
        unassignedUsers: unassigned.affected ?? 0,
      };
    });
  }

  /** Plates only have to be unique among the active vehicles of a branch; archived ones may come back. */
  private async assertPlateFree(licensePlate: string, branchId: string | null, exceptId?: string): Promise<void> {
    const active = await this.repository.findOne({
      where: { licensePlate, branchId: branchId ?? IsNull(), archivedAt: IsNull() },
    });
    if (active && active.id !== exceptId) {
      throw new BadRequestException("Kennzeichen bereits vergeben");
    }
  }

  /** Unbooked counts would later be booked onto an archived vehicle; they must be booked first. */
  private async assertNoUnbookedInventory(vehicle: Vehicle, action: "ersetzen" | "stilllegen"): Promise<void> {
    const openLines = await this.repository.manager.getRepository(InventoryLine).find({
      where: {
        vehicle: { id: vehicle.id },
        session: { status: In([InventorySessionStatus.DRAFT, InventorySessionStatus.SUBMITTED]) },
      },
      relations: { session: true },
    });
    const unbooked = openLines.filter((line) => line.countedQuantity - line.expectedQuantity - (line.bookedDelta ?? 0) !== 0);
    if (unbooked.length > 0) {
      const sessionNames = [...new Set(unbooked.map((line) => line.session?.name).filter(Boolean))].join(", ");
      throw new ConflictException(
        `Für ${vehicle.licensePlate} gibt es noch ${unbooked.length} nicht gebuchte Inventur-Position(en)` +
          (sessionNames ? ` (${sessionNames})` : "") +
          `. Bitte zuerst buchen, dann das Fahrzeug ${action}.`,
      );
    }
  }
}
