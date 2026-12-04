import { BadRequestException } from "@nestjs/common";
import type { EntityManager } from "typeorm";

import type { StockService } from "../stock/stock.service";

import type { InventoryLine } from "./entities/inventory-line.entity";
import { InventoryBookingService } from "./inventory-booking.service";

// Only the class reference is needed for DI metadata; the real service pulls in the whole stock module.
jest.mock("../stock/stock.service", () => ({ StockService: class {} }));

const buildLine = (overrides: Partial<InventoryLine> = {}): InventoryLine =>
  ({
    id: "line-1",
    item: { id: "item-1", code: "A-1", storageLocation: { id: "shelf-1" } },
    vehicle: null,
    location: null,
    countedQuantity: 5,
    expectedQuantity: 8,
    bookedDelta: null,
    ...overrides,
  }) as unknown as InventoryLine;

describe("InventoryBookingService", () => {
  let recordMovement: jest.Mock;
  let update: jest.Mock;
  let find: jest.Mock;
  let service: InventoryBookingService;
  let manager: EntityManager;

  beforeEach(() => {
    recordMovement = jest.fn().mockResolvedValue(undefined);
    update = jest.fn().mockResolvedValue(undefined);
    service = new InventoryBookingService({ recordMovement } as unknown as StockService);
    find = jest.fn().mockResolvedValue([{ quantity: 100 }]);
    manager = { update, find } as unknown as EntityManager;
  });

  it("books the full difference of a line that was never booked", async () => {
    const line = buildLine();

    const result = await service.bookOpenDeltas(manager, [line], "session-1", "Inventur 2026");

    expect(recordMovement).toHaveBeenCalledWith(
      expect.objectContaining({ itemId: "item-1", locationId: "shelf-1", type: "CHECKOUT", quantity: 3 }),
      manager,
    );
    expect(line.bookedDelta).toBe(-3);
    expect(result).toEqual({ bookedLineCount: 1, bookedDeltaSum: -3, limitedItemCodes: [] });
  });

  it("does not book a line twice", async () => {
    const line = buildLine({ bookedDelta: -3 });

    const result = await service.bookOpenDeltas(manager, [line], "session-1", "Inventur 2026");

    expect(recordMovement).not.toHaveBeenCalled();
    expect(result.bookedLineCount).toBe(0);
  });

  it("books only the change after a recount", async () => {
    const line = buildLine({ countedQuantity: 9, bookedDelta: -3, vehicle: { id: "vehicle-1" } as never });

    await service.bookOpenDeltas(manager, [line], "session-1", "Inventur 2026");

    expect(recordMovement).toHaveBeenCalledWith(
      expect.objectContaining({ vehicleId: "vehicle-1", type: "CHECKIN", quantity: 4 }),
      manager,
    );
    expect(update).toHaveBeenCalledWith(expect.anything(), { id: "line-1" }, { bookedDelta: 1 });
  });

  it("books out at most the remaining stock instead of failing", async () => {
    find.mockResolvedValue([{ quantity: 1 }]);
    const line = buildLine({ vehicle: { id: "vehicle-1" } as never });

    const result = await service.bookOpenDeltas(manager, [line], "session-1", "Inventur 2026");

    expect(recordMovement).toHaveBeenCalledWith(expect.objectContaining({ type: "CHECKOUT", quantity: 1 }), manager);
    expect(line.bookedDelta).toBe(-3);
    expect(result).toEqual({ bookedLineCount: 1, bookedDeltaSum: -1, limitedItemCodes: ["A-1"] });
  });

  it("skips the movement when nothing is left in stock", async () => {
    find.mockResolvedValue([]);
    const line = buildLine();

    const result = await service.bookOpenDeltas(manager, [line], "session-1", "Inventur 2026");

    expect(recordMovement).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledWith(expect.anything(), { id: "line-1" }, { bookedDelta: -3 });
    expect(result.limitedItemCodes).toEqual(["A-1"]);
  });

  it("rejects differences without a stock location before booking anything", async () => {
    const bookable = buildLine({ id: "line-ok" });
    const unbookable = buildLine({ id: "line-x", item: { id: "item-2", code: "B-2", storageLocation: null } as never });

    await expect(service.bookOpenDeltas(manager, [bookable, unbookable], "s", "n")).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(recordMovement).not.toHaveBeenCalled();
  });
});
