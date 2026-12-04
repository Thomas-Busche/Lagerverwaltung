import { BadRequestException, Injectable } from "@nestjs/common";
import { EntityManager } from "typeorm";

import { StockLevel } from "../stock/entities/stock-level.entity";
import { StockService } from "../stock/stock.service";

import { InventoryLine } from "./entities/inventory-line.entity";

export interface InventoryBookingResult {
  bookedLineCount: number;
  bookedDeltaSum: number;
  /** Items whose stock was lower than the difference to book out; booked down to 0 only. */
  limitedItemCodes: string[];
}

/**
 * Books inventory differences as stock movements using delta bookings: each line remembers
 * the difference already booked (bookedDelta), so only the change since the last booking is
 * booked. This keeps per-user, per-vehicle and final bookings free of double bookings.
 */
@Injectable()
export class InventoryBookingService {
  constructor(private readonly stockService: StockService) {}

  /** Difference that is not yet reflected in stock for this line. */
  static openDelta(line: InventoryLine): number {
    return line.countedQuantity - line.expectedQuantity - (line.bookedDelta ?? 0);
  }

  /** Stock location a line is booked to: vehicle, explicit location or the item's storage location. */
  static bookingTarget(line: InventoryLine): { vehicleId?: string; locationId?: string } | null {
    if (line.vehicle?.id) {
      return { vehicleId: line.vehicle.id };
    }
    const locationId = line.location?.id ?? line.item?.storageLocation?.id;
    return locationId ? { locationId } : null;
  }

  /**
   * Must run inside a transaction (manager) so that movements and bookedDelta updates
   * commit or roll back together. Lines need the relations item, item.storageLocation,
   * vehicle and location.
   */
  async bookOpenDeltas(
    manager: EntityManager,
    lines: InventoryLine[],
    sessionId: string,
    sessionName: string,
  ): Promise<InventoryBookingResult> {
    const linesToBook = lines.filter((line) => InventoryBookingService.openDelta(line) !== 0);

    const unbookable = linesToBook.filter((line) => !InventoryBookingService.bookingTarget(line));
    if (unbookable.length > 0) {
      const codes = unbookable.map((line) => line.item?.code ?? line.id).join(", ");
      throw new BadRequestException(
        `Differenzen ohne Fahrzeug und ohne Lagerort können nicht gebucht werden (Artikel: ${codes}).`,
      );
    }

    let bookedDeltaSum = 0;
    const limitedItemCodes: string[] = [];
    for (const line of linesToBook) {
      const deltaToBook = InventoryBookingService.openDelta(line);
      const previouslyBooked = line.bookedDelta ?? 0;
      const currentDelta = previouslyBooked + deltaToBook;
      const target = InventoryBookingService.bookingTarget(line);

      // Stock may have been booked out since counting (e.g. parts used during the inventory).
      // Stock cannot go negative, so book out at most what is still there instead of failing.
      let quantity = Math.abs(deltaToBook);
      if (deltaToBook < 0) {
        const available = await this.availableStock(manager, line.item.id, target);
        if (available < quantity) {
          quantity = available;
          limitedItemCodes.push(line.item?.code ?? line.id);
        }
      }

      if (quantity > 0) {
        const limitedNote = quantity < Math.abs(deltaToBook) ? `, begrenzt auf Bestand ${quantity}` : "";
        await this.stockService.recordMovement(
          {
            itemId: line.item.id,
            ...target,
            type: deltaToBook > 0 ? "CHECKIN" : "CHECKOUT",
            quantity,
            occurredAt: new Date().toISOString(),
            note: `Inventur ${sessionName}: Delta ${deltaToBook > 0 ? "+" : ""}${deltaToBook} (vorher: ${previouslyBooked}, neu: ${currentDelta}${limitedNote})`,
            source: `inventory:${sessionId}:${line.id}`,
          },
          manager,
        );
        bookedDeltaSum += deltaToBook > 0 ? quantity : -quantity;
      }

      // The line counts as booked even when limited: the remaining stock is 0 either way.
      line.bookedDelta = currentDelta;
      await manager.update(InventoryLine, { id: line.id }, { bookedDelta: currentDelta });
    }

    return { bookedLineCount: linesToBook.length, bookedDeltaSum, limitedItemCodes };
  }

  private async availableStock(
    manager: EntityManager,
    itemId: string,
    target: { vehicleId?: string; locationId?: string } | null,
  ): Promise<number> {
    if (!target) return 0;
    const levels = await manager.find(StockLevel, {
      where: target.vehicleId
        ? { item: { id: itemId }, vehicle: { id: target.vehicleId } }
        : { item: { id: itemId }, location: { id: target.locationId } },
    });
    return levels.reduce((sum, level) => sum + level.quantity, 0);
  }
}
