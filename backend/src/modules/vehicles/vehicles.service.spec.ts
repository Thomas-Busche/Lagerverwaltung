/* eslint-disable @typescript-eslint/require-await -- the fake repository mimics async TypeORM calls */
import { BadRequestException, ConflictException } from "@nestjs/common";

import { VehiclesService } from "./vehicles.service";

jest.mock("@nestjs/typeorm", () => ({ InjectRepository: () => () => undefined }));
jest.mock("../locations/locations.service", () => ({ LocationsService: class {} }));

type Row = Record<string, unknown>;

const oldVehicle = () => ({
  id: "old", licensePlate: "H-AB 1", description: "Alt", branchId: "b1", archivedAt: null, replacedByVehicleId: null,
});

/** Minimal fake of the TypeORM repository/manager calls used by VehiclesService.replace. */
const setup = (opts: { vehicles?: Row[]; inventoryLines?: Row[]; levels?: Row[] } = {}) => {
  const vehicles: Row[] = opts.vehicles ?? [oldVehicle()];
  const saved: Row[] = [];
  const updates: Array<{ entity: string; set: unknown; where: unknown }> = [];
  const userUpdates: unknown[] = [];

  const matches = (row: Row, where: Row) =>
    Object.entries(where).every(([key, value]) =>
      typeof value === "object" && value !== null ? row[key] === null || row[key] === undefined : row[key] === value);

  const manager = {
    create: (_entity: unknown, data: Row) => ({ ...data }),
    save: jest.fn(async (entity: Row | Row[]) => {
      const list = Array.isArray(entity) ? entity : [entity];
      list.forEach((row) => {
        if (!row.id) row.id = `new-${saved.length}`;
        saved.push(row);
      });
      return entity;
    }),
    find: jest.fn(async () => opts.levels ?? []),
    findOne: jest.fn(async () => ({ id: "old-loc" })),
    update: jest.fn(async (_entity: unknown, where: unknown, set: unknown) => {
      userUpdates.push({ where, set });
      return { affected: 1 };
    }),
    createQueryBuilder: () => {
      const entry: { entity: string; set: unknown; where: unknown } = { entity: "", set: null, where: null };
      const qb = {
        update: (entity: { name: string }) => { entry.entity = entity.name; return qb; },
        set: (set: unknown) => { entry.set = set; return qb; },
        where: (_sql: string, params: unknown) => { entry.where = params; return qb; },
        execute: async () => { updates.push(entry); return {}; },
      };
      return qb;
    },
    getRepository: () => ({ find: jest.fn(async () => opts.inventoryLines ?? []) }),
    transaction: async (cb: (m: unknown) => Promise<unknown>) => cb(manager),
  };
  const repository = {
    findOne: jest.fn(async ({ where }: { where: Row }) => vehicles.find((row) => matches(row, where)) ?? null),
    manager,
  };
  const service = new VehiclesService(repository as never, {} as never, {} as never);
  return { service, saved, updates, userUpdates };
};

describe("VehiclesService.replace", () => {
  it("moves stock to the new vehicle, records paired movements, reassigns users and archives the old one", async () => {
    const levels = [
      { id: "l1", quantity: 5, item: { id: "i1" } },
      { id: "l2", quantity: 0, item: { id: "i2" } },
    ];
    const { service, saved, updates, userUpdates } = setup({ levels });

    const result = await service.replace("old", { licensePlate: "h-rr 1472", description: " Neu " }, "b1", "u1");

    expect(result.vehicle).toMatchObject({ licensePlate: "H-RR 1472", description: "Neu", branchId: "b1" });
    expect(result.archived).toMatchObject({ id: "old", replacedByVehicleId: result.vehicle.id });
    expect(result.archived.archivedAt).toBeInstanceOf(Date);
    expect(result).toMatchObject({ movedPositions: 2, movedQuantity: 5, reassignedUsers: 1 });

    const movements = saved.filter((row) => row.source === "Fahrzeugwechsel");
    expect(movements.map((row) => row.quantity)).toEqual([-5, 5]);
    expect(movements.every((row) => row.type === "ADJUSTMENT")).toBe(true);

    expect(updates.map((entry) => entry.entity)).toEqual(["StockLevel", "RestockRequest"]);
    expect(userUpdates).toEqual([{ where: { vehicleId: "old" }, set: { vehicleId: result.vehicle.id } }]);
  });

  it("refuses while counts of the old vehicle are not booked yet", async () => {
    const inventoryLines = [{ countedQuantity: 3, expectedQuantity: 5, bookedDelta: null, session: { name: "Inventur 2026" } }];
    const { service } = setup({ inventoryLines });
    await expect(service.replace("old", { licensePlate: "H-RR 1472", description: "Neu" }, "b1", "u1"))
      .rejects.toBeInstanceOf(ConflictException);
  });

  it("allows booked counts of the old vehicle", async () => {
    const inventoryLines = [{ countedQuantity: 3, expectedQuantity: 5, bookedDelta: -2, session: { name: "Inventur 2026" } }];
    const { service } = setup({ inventoryLines });
    await expect(service.replace("old", { licensePlate: "H-RR 1472", description: "Neu" }, "b1", "u1")).resolves.toBeDefined();
  });

  it("refuses an already replaced vehicle", async () => {
    const { service } = setup({ vehicles: [{ ...oldVehicle(), archivedAt: new Date() }] });
    await expect(service.replace("old", { licensePlate: "H-RR 1472", description: "Neu" }, "b1", "u1"))
      .rejects.toBeInstanceOf(BadRequestException);
  });

  it("refuses a plate that is already taken in the branch", async () => {
    const { service } = setup({ vehicles: [oldVehicle(), { id: "x", licensePlate: "H-RR 1472", branchId: "b1", archivedAt: null }] });
    await expect(service.replace("old", { licensePlate: "H-RR 1472", description: "Neu" }, "b1", "u1"))
      .rejects.toThrow("Kennzeichen bereits vergeben");
  });

  it("allows a plate that only an archived vehicle carries", async () => {
    const { service } = setup({
      vehicles: [oldVehicle(), { id: "x", licensePlate: "H-RR 1472", branchId: "b1", archivedAt: new Date() }],
    });
    await expect(service.replace("old", { licensePlate: "H-RR 1472", description: "Neu" }, "b1", "u1")).resolves.toBeDefined();
  });
});
