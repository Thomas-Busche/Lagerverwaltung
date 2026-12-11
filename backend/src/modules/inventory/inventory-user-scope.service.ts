import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, EntityManager, In, IsNull, MoreThan, Repository } from "typeorm";

import { LocationsService } from "../locations/locations.service";
import { LogCategory, LogLevel } from "../logging/entities/system-log.entity";
import { LoggingService } from "../logging/services/logging.service";
import { StockLevel } from "../stock/entities/stock-level.entity";
import { User } from "../users/entities/user.entity";
import { UsersService } from "../users/users.service";
import { Vehicle } from "../vehicles/entities/vehicle.entity";
import { VehiclesService } from "../vehicles/vehicles.service";

import { InventoryLine } from "./entities/inventory-line.entity";
import { InventorySession, InventorySessionStatus } from "./entities/inventory-session.entity";
import { InventoryUserStatus, InventoryUserStatusState } from "./entities/inventory-user-status.entity";
import { InventoryVehicleStatus, InventoryVehicleStatusState } from "./entities/inventory-vehicle-status.entity";
import { InventoryBookingService } from "./inventory-booking.service";
import { InventoryService, type InventoryDifference } from "./inventory.service";

/**
 * Warehouses a user counts in an inventory. Technicians are often assigned to a warehouse only to
 * take parts from it; their inventory scope is their vehicle alone.
 */
export const inventoryWarehousesOf = (user: Pick<User, "role" | "locations">) =>
  user.role === "TECHNICIAN" ? [] : (user.locations ?? []);

/** A user's inventory scope: their vehicle and/or their warehouses incl. all sub-locations. */
interface UserScope {
  user: User;
  vehicleId: string | null;
  warehouseLocationIds: Set<string>;
}

/** The requesting user, as far as authorization within this service needs it. */
export interface InventoryRequester {
  id: string;
  username: string;
  role: string;
  branchId: string | null;
}

export interface InventoryUserScopeStatusDto {
  userId: string;
  displayName: string;
  vehicleLabel: string | null;
  warehouseNames: string[];
  status: InventoryUserStatusState;
  submittedBy: string | null;
  submittedAt: Date | null;
  bookedBy: string | null;
  bookedAt: Date | null;
  lineCount: number;
  openDifferenceCount: number;
}

export interface InventoryMissingItemDto {
  itemId: string;
  itemCode: string;
  itemDescription: string;
  itemDescriptionSecondary: string | null;
  manufacturer: string;
  productGroup: string;
  /** License plate for vehicle stock, warehouse/shelf name for warehouse stock. */
  stockPlace: string;
  stockQuantity: number;
}

export interface InventoryUserScopeReviewDto {
  userId: string;
  displayName: string;
  status: InventoryUserStatusState;
  differences: InventoryDifference[];
  missingItems: InventoryMissingItemDto[];
}

@Injectable()
export class InventoryUserScopeService {
  constructor(
    @InjectRepository(InventoryUserStatus)
    private readonly userStatusRepository: Repository<InventoryUserStatus>,
    @InjectRepository(InventoryVehicleStatus)
    private readonly vehicleStatusRepository: Repository<InventoryVehicleStatus>,
    @InjectRepository(StockLevel)
    private readonly stockLevelsRepository: Repository<StockLevel>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly inventoryService: InventoryService,
    private readonly bookingService: InventoryBookingService,
    private readonly usersService: UsersService,
    private readonly locationsService: LocationsService,
    private readonly loggingService: LoggingService,
    private readonly dataSource: DataSource,
    private readonly vehiclesService: VehiclesService,
  ) {}

  /** Lines of the session that belong to the user's vehicle and/or warehouses. */
  async getLinesForUser(session: InventorySession, userId: string): Promise<InventoryLine[]> {
    const scope = await this.resolveScope(userId, session);
    return this.filterLinesInScope(session.lines ?? [], scope);
  }

  /**
   * Lines a requester may see: managers see everything; users with a vehicle and/or warehouse
   * only their own scope plus the lines they recorded themselves. Users without any assignment
   * keep seeing all lines (no scope to restrict to).
   */
  async getVisibleLines(session: InventorySession, requester: InventoryRequester): Promise<InventoryLine[]> {
    const lines = session.lines ?? [];
    if (requester.role === "MANAGER") {
      return lines;
    }
    const user = await this.usersService.findOneById(requester.id);
    if (!user || (!user.vehicleId && inventoryWarehousesOf(user).length === 0)) {
      return lines;
    }
    const scope = await this.buildScope(user, session);
    const scopeLineIds = new Set(this.filterLinesInScope(lines, scope).map((line) => line.id));
    return lines.filter((line) => scopeLineIds.has(line.id) || line.countedByUserId === requester.id);
  }

  /** Manager overview: one row per user who takes part in the session. */
  async getUserStatuses(sessionId: string, branchId: string | null): Promise<InventoryUserScopeStatusDto[]> {
    const session = await this.loadSession(sessionId, branchId);
    const participants = await this.findParticipants(session);
    const [userStatuses, vehicleStatuses] = await Promise.all([
      this.userStatusRepository.find({ where: { session: { id: sessionId } } }),
      this.vehicleStatusRepository.find({ where: { session: { id: sessionId } }, relations: ["vehicle"] }),
    ]);

    const rows: InventoryUserScopeStatusDto[] = [];
    for (const participant of participants) {
      const scope = await this.buildScope(participant, session);
      const lines = this.filterLinesInScope(session.lines ?? [], scope);
      const userStatus = userStatuses.find((entry) => entry.userId === participant.id);
      const vehicleStatus = scope.vehicleId
        ? vehicleStatuses.find((entry) => entry.vehicle?.id === scope.vehicleId)
        : undefined;
      const vehicleSubmitted = vehicleStatus?.status === InventoryVehicleStatusState.SUBMITTED;
      const isSubmitted = userStatus?.status === InventoryUserStatusState.SUBMITTED || vehicleSubmitted;

      rows.push({
        userId: participant.id,
        displayName: participant.displayName || participant.username,
        vehicleLabel: this.vehicleLabelOf(session, scope.vehicleId, vehicleStatus),
        warehouseNames: inventoryWarehousesOf(participant).map((location) => location.name || location.code),
        status: isSubmitted ? InventoryUserStatusState.SUBMITTED : InventoryUserStatusState.DRAFT,
        submittedBy: userStatus?.submittedBy ?? vehicleStatus?.submittedBy ?? null,
        submittedAt: userStatus?.submittedAt ?? vehicleStatus?.submittedAt ?? null,
        bookedBy: userStatus?.bookedBy ?? null,
        bookedAt: userStatus?.bookedAt ?? null,
        lineCount: lines.length,
        openDifferenceCount: lines.filter((line) => InventoryBookingService.openDelta(line) !== 0).length,
      });
    }

    return rows.sort((a, b) => a.displayName.localeCompare(b.displayName, "de", { sensitivity: "base" }));
  }

  /** Differences and not yet counted items within one user's scope. */
  async getUserReview(
    sessionId: string,
    userId: string,
    requester: InventoryRequester,
  ): Promise<InventoryUserScopeReviewDto> {
    this.ensureMayAccessUser(requester, userId);
    const session = await this.loadSession(sessionId, requester.branchId);
    const scope = await this.resolveScope(userId, session);
    const lines = this.filterLinesInScope(session.lines ?? [], scope);
    const lineIds = new Set(lines.map((line) => line.id));

    const { differences } = await this.inventoryService.getSessionDifferences(sessionId, {
      branchId: requester.branchId,
    });

    return {
      userId,
      displayName: scope.user.displayName || scope.user.username,
      status: await this.resolveStatus(sessionId, scope),
      differences: differences.filter((difference) => lineIds.has(difference.lineId)),
      missingItems: await this.findMissingItems(scope, lines),
    };
  }

  private async resolveStatus(sessionId: string, scope: UserScope): Promise<InventoryUserStatusState> {
    const userStatus = await this.userStatusRepository.findOne({
      where: { session: { id: sessionId }, userId: scope.user.id },
    });
    if (userStatus?.status === InventoryUserStatusState.SUBMITTED) {
      return InventoryUserStatusState.SUBMITTED;
    }
    if (scope.vehicleId) {
      const vehicleStatus = await this.vehicleStatusRepository.findOne({
        where: { session: { id: sessionId }, vehicle: { id: scope.vehicleId } },
      });
      if (vehicleStatus?.status === InventoryVehicleStatusState.SUBMITTED) {
        return InventoryUserStatusState.SUBMITTED;
      }
    }
    return InventoryUserStatusState.DRAFT;
  }

  /** Non-manager without vehicle: submit the own warehouse count without locking the whole session. */
  async submitOwnWarehouseScope(sessionId: string, requester: InventoryRequester): Promise<InventoryUserScopeStatusDto[]> {
    const session = await this.loadSession(sessionId, requester.branchId);
    this.ensureSessionDraft(session);
    const scope = await this.resolveScope(requester.id, session);
    if (this.filterLinesInScope(session.lines ?? [], scope).length === 0) {
      throw new BadRequestException("Für deinen Lagerbereich liegen keine Inventurzeilen vor.");
    }

    const userStatus = await this.getOrCreateUserStatus(session, requester.id);
    if (userStatus.status === InventoryUserStatusState.SUBMITTED) {
      throw new ConflictException("Deine Zählung wurde bereits zur Prüfung eingereicht.");
    }
    userStatus.status = InventoryUserStatusState.SUBMITTED;
    userStatus.submittedBy = requester.username;
    userStatus.submittedAt = new Date();
    await this.userStatusRepository.save(userStatus);

    await this.audit("inventory_user_submitted", { sessionId, userId: requester.id }, requester.id);
    return this.getUserStatuses(sessionId, requester.branchId);
  }

  /**
   * Manager: books the open differences of one user's scope and marks the user (and their
   * vehicle) as submitted, so they cannot change their count afterwards without a reopen.
   */
  async bookUserScope(sessionId: string, userId: string, requester: InventoryRequester) {
    const session = await this.loadSession(sessionId, requester.branchId);
    this.ensureSessionDraft(session);
    const scope = await this.resolveScope(userId, session);
    const lineIds = this.filterLinesInScope(session.lines ?? [], scope).map((line) => line.id);
    if (lineIds.length === 0) {
      throw new BadRequestException("Für diesen Benutzer liegen keine Inventurzeilen vor.");
    }

    const now = new Date();
    const bookingResult = await this.dataSource.transaction(async (manager) => {
      await this.inventoryService.lockSession(manager, sessionId);
      const lines = await this.inventoryService.loadLinesForBooking(manager, sessionId, { lineIds });
      const result = await this.bookingService.bookOpenDeltas(manager, lines, sessionId, session.name);

      const userStatus = await this.getOrCreateUserStatus(session, userId, manager);
      if (userStatus.status !== InventoryUserStatusState.SUBMITTED) {
        userStatus.submittedBy = requester.username;
        userStatus.submittedAt = now;
      }
      userStatus.status = InventoryUserStatusState.SUBMITTED;
      userStatus.bookedBy = requester.username;
      userStatus.bookedAt = now;
      await manager.save(userStatus);

      if (scope.vehicleId && lines.some((line) => line.vehicle?.id === scope.vehicleId)) {
        await this.markVehicleBooked(manager, session, scope.vehicleId, requester.username, now);
      }
      return result;
    });

    await this.audit(
      "inventory_user_booked",
      { sessionId, userId, bookedLineCount: bookingResult.bookedLineCount, deltaSum: bookingResult.bookedDeltaSum },
      requester.id,
    );
    return { ...bookingResult, statuses: await this.getUserStatuses(sessionId, requester.branchId) };
  }

  /** Manager: lets the user continue counting (vehicle lines are re-based on the current stock). */
  async reopenUserScope(sessionId: string, userId: string, requester: InventoryRequester) {
    const session = await this.loadSession(sessionId, requester.branchId);
    this.ensureSessionDraft(session);
    const scope = await this.resolveScope(userId, session);

    const userStatus = await this.userStatusRepository.findOne({
      where: { session: { id: sessionId }, userId },
    });
    if (userStatus?.status === InventoryUserStatusState.SUBMITTED) {
      userStatus.status = InventoryUserStatusState.DRAFT;
      userStatus.submittedBy = null;
      userStatus.submittedAt = null;
      await this.userStatusRepository.save(userStatus);
    }

    if (scope.vehicleId) {
      const vehicleStatus = await this.vehicleStatusRepository.findOne({
        where: { session: { id: sessionId }, vehicle: { id: scope.vehicleId } },
      });
      if (vehicleStatus?.status === InventoryVehicleStatusState.SUBMITTED) {
        await this.inventoryService.reopenVehicle(sessionId, scope.vehicleId, requester.username, requester.branchId);
      }
    }

    await this.audit("inventory_user_reopened", { sessionId, userId }, requester.id);
    return this.getUserStatuses(sessionId, requester.branchId);
  }

  /** Blocks changes to warehouse lines once the user has submitted their count. */
  async ensureUserScopeEditable(sessionId: string, userId: string): Promise<void> {
    const userStatus = await this.userStatusRepository.findOne({
      where: { session: { id: sessionId }, userId },
    });
    if (userStatus?.status === InventoryUserStatusState.SUBMITTED) {
      throw new ConflictException(
        "Deine Zählung wurde bereits eingereicht und kann nicht mehr bearbeitet werden. Bitte den Admin um Freigabe.",
      );
    }
  }

  /** Deleting a warehouse line is a change to the requester's submitted count as well. */
  async ensureLineEditableBy(lineId: string, userId: string): Promise<void> {
    const line = await this.dataSource.manager.findOne(InventoryLine, {
      where: { id: lineId },
      relations: ["session", "vehicle"],
    });
    if (line && !line.vehicle) {
      await this.ensureUserScopeEditable(line.session.id, userId);
    }
  }

  private ensureMayAccessUser(requester: InventoryRequester, userId: string) {
    if (requester.role !== "MANAGER" && requester.id !== userId) {
      throw new ForbiddenException("Du kannst nur deine eigene Inventur einsehen.");
    }
  }

  private ensureSessionDraft(session: InventorySession) {
    if (session.status !== InventorySessionStatus.DRAFT) {
      throw new ConflictException(
        `Session ist im Status ${session.status}. Buchen und Freigeben pro Benutzer ist nur in laufenden Inventuren möglich.`,
      );
    }
  }

  private async loadSession(sessionId: string, branchId: string | null): Promise<InventorySession> {
    const session = await this.inventoryService.findSessionById(sessionId, branchId);
    if (!session) {
      throw new NotFoundException("Inventur-Session nicht gefunden");
    }
    return session;
  }

  /** Same participant rule as the export filter: assigned users, else all branch users with a scope. */
  private async findParticipants(session: InventorySession): Promise<User[]> {
    const assignedIds = session.assignedUserIds ?? [];
    if (assignedIds.length > 0) {
      return this.usersRepository.find({ where: { id: In(assignedIds) }, relations: ["locations"] });
    }
    const branchUsers = await this.usersService.findAll(session.branchId);
    return branchUsers.filter((entry) => !!entry.vehicleId || inventoryWarehousesOf(entry).length > 0);
  }

  private async resolveScope(userId: string, session: InventorySession): Promise<UserScope> {
    const user = await this.usersService.findOneById(userId);
    if (!user) {
      throw new NotFoundException("Benutzer nicht gefunden.");
    }
    if (!user.vehicleId && inventoryWarehousesOf(user).length === 0) {
      throw new BadRequestException(
        "Dem Benutzer ist weder ein Fahrzeug noch ein Lager zugeordnet. Bitte zuerst zuweisen.",
      );
    }
    return this.buildScope(user, session);
  }

  private async buildScope(user: User, session: InventorySession): Promise<UserScope> {
    const warehouseLocationIds = new Set<string>();
    for (const location of inventoryWarehousesOf(user)) {
      const descendantIds = await this.locationsService.getDescendantLocationIds(location.id, session.branchId);
      descendantIds.forEach((id) => warehouseLocationIds.add(id));
    }
    return { user, vehicleId: await this.vehicleForSession(user.vehicleId ?? null, session), warehouseLocationIds };
  }

  /**
   * The user's vehicle as far as this session is concerned. After "Fahrzeug ersetzen" an older
   * session holds the count of the replaced vehicle, so it stays the user's scope there.
   */
  private async vehicleForSession(vehicleId: string | null, session: InventorySession): Promise<string | null> {
    if (!vehicleId) return null;
    const countedVehicleIds = new Set((session.lines ?? []).map((line) => line.vehicle?.id).filter(Boolean));
    if (countedVehicleIds.size === 0 || countedVehicleIds.has(vehicleId)) return vehicleId;
    const predecessorIds = await this.vehiclesService.findPredecessorIds(vehicleId);
    return predecessorIds.find((id) => countedVehicleIds.has(id)) ?? vehicleId;
  }

  private filterLinesInScope(lines: InventoryLine[], scope: UserScope): InventoryLine[] {
    return lines.filter((line) => {
      if (line.vehicle) {
        return line.vehicle.id === scope.vehicleId;
      }
      // Same fallback as the difference calculation: no explicit location → item's storage location
      const lineLocationId = line.location?.id ?? line.item?.storageLocation?.id ?? null;
      return !!lineLocationId && scope.warehouseLocationIds.has(lineLocationId);
    });
  }

  /** Items with stock in the user's scope that have no inventory line yet; stock stays untouched. */
  private async findMissingItems(scope: UserScope, lines: InventoryLine[]): Promise<InventoryMissingItemDto[]> {
    const missingItems: InventoryMissingItemDto[] = [];

    if (scope.vehicleId) {
      const countedItemIds = new Set(lines.filter((line) => line.vehicle).map((line) => line.item?.id));
      const vehicleStock = await this.stockLevelsRepository.find({
        where: { vehicle: { id: scope.vehicleId }, quantity: MoreThan(0) },
        relations: ["item", "vehicle"],
      });
      vehicleStock
        .filter((level) => level.item && !countedItemIds.has(level.item.id))
        .forEach((level) => missingItems.push(this.toMissingItem(level, level.vehicle?.licensePlate ?? "Fahrzeug")));
    }

    if (scope.warehouseLocationIds.size > 0) {
      const countedItemIds = new Set(lines.filter((line) => !line.vehicle).map((line) => line.item?.id));
      const warehouseStock = await this.stockLevelsRepository.find({
        where: { location: { id: In([...scope.warehouseLocationIds]) }, vehicle: IsNull(), quantity: MoreThan(0) },
        relations: ["item", "location"],
      });
      warehouseStock
        .filter((level) => level.item && !countedItemIds.has(level.item.id))
        .forEach((level) =>
          missingItems.push(this.toMissingItem(level, level.location?.name || level.location?.code || "Lager")),
        );
    }

    return missingItems.sort(
      (a, b) =>
        a.stockPlace.localeCompare(b.stockPlace, "de", { sensitivity: "base" }) ||
        a.itemCode.localeCompare(b.itemCode, "de", { sensitivity: "base" }),
    );
  }

  private toMissingItem(level: StockLevel, stockPlace: string): InventoryMissingItemDto {
    return {
      itemId: level.item.id,
      itemCode: level.item.code,
      itemDescription: level.item.description,
      itemDescriptionSecondary: level.item.descriptionSecondary ?? null,
      manufacturer: level.item.manufacturer ?? "",
      productGroup: level.item.productGroup ?? "",
      stockPlace,
      stockQuantity: level.quantity,
    };
  }

  private vehicleLabelOf(
    session: InventorySession,
    vehicleId: string | null,
    vehicleStatus?: InventoryVehicleStatus,
  ): string | null {
    if (!vehicleId) return null;
    const vehicle = vehicleStatus?.vehicle ?? session.lines?.find((line) => line.vehicle?.id === vehicleId)?.vehicle;
    return vehicle?.licensePlate || vehicle?.description || "Fahrzeug";
  }

  private async getOrCreateUserStatus(
    session: InventorySession,
    userId: string,
    manager: EntityManager = this.dataSource.manager,
  ): Promise<InventoryUserStatus> {
    const existing = await manager.findOne(InventoryUserStatus, {
      where: { session: { id: session.id }, userId },
    });
    if (existing) return existing;
    return manager.save(
      manager.create(InventoryUserStatus, {
        session: { id: session.id } as InventorySession,
        userId,
        status: InventoryUserStatusState.DRAFT,
        submittedBy: null,
        submittedAt: null,
        bookedBy: null,
        bookedAt: null,
      }),
    );
  }

  private async markVehicleBooked(
    manager: EntityManager,
    session: InventorySession,
    vehicleId: string,
    username: string,
    bookedAt: Date,
  ) {
    let vehicleStatus = await manager.findOne(InventoryVehicleStatus, {
      where: { session: { id: session.id }, vehicle: { id: vehicleId } },
    });
    if (!vehicleStatus) {
      vehicleStatus = manager.create(InventoryVehicleStatus, {
        session: { id: session.id } as InventorySession,
        vehicle: { id: vehicleId } as Vehicle,
        submittedBy: null,
        submittedAt: null,
      });
    }
    if (vehicleStatus.status !== InventoryVehicleStatusState.SUBMITTED) {
      vehicleStatus.submittedBy = username;
      vehicleStatus.submittedAt = bookedAt;
    }
    vehicleStatus.status = InventoryVehicleStatusState.SUBMITTED;
    vehicleStatus.adjustmentsApplied = true;
    await manager.save(vehicleStatus);
  }

  private async audit(action: string, details: Record<string, unknown>, actorUserId: string) {
    await this.loggingService.log(LogLevel.INFO, LogCategory.INVENTORY, action, JSON.stringify(details), {
      userId: actorUserId,
    });
  }
}
