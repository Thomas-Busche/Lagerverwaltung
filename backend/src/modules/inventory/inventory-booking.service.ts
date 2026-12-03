import { BadRequestException, Injectable } from "@nestjs/common";
import { EntityManager } from "typeorm";

import { StockService } from "../stock/stock.service";

import { InventoryLine } from "./entities/inventory-line.entity";

export interface InventoryBookingResult {
  bookedLineCount: number;
  bookedDeltaSum: number;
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
    for (const line of linesToBook) {
      const deltaToBook = InventoryBookingService.openDelta(line);
      const previouslyBooked = line.bookedDelta ?? 0;
      const currentDelta = previouslyBooked + deltaToBook;

      await this.stockService.recordMovement(
        {
          itemId: line.item.id,
          ...InventoryBookingService.bookingTarget(line),
          type: deltaToBook > 0 ? "CHECKIN" : "CHECKOUT",
          quantity: Math.abs(deltaToBook),
          occurredAt: new Date().toISOString(),
          note: `Inventur ${sessionName}: Delta ${deltaToBook > 0 ? "+" : ""}${deltaToBook} (vorher: ${previouslyBooked}, neu: ${currentDelta})`,
          source: `inventory:${sessionId}:${line.id}`,
        },
        manager,
      );

      line.bookedDelta = currentDelta;
      await manager.update(InventoryLine, { id: line.id }, { bookedDelta: currentDelta });
      bookedDeltaSum += deltaToBook;
    }

    return { bookedLineCount: linesToBook.length, bookedDeltaSum };
  }
}
