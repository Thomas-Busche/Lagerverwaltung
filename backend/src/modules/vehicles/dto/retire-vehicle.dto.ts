import { IsIn, IsOptional, IsString, MaxLength, ValidateIf } from "class-validator";

export const RETIRE_STOCK_HANDLING = ["RETURN_TO_WAREHOUSE", "KEEP_ON_VEHICLE"] as const;
export type RetireStockHandling = (typeof RETIRE_STOCK_HANDLING)[number];

// "Fahrzeug stilllegen": archive a vehicle without a successor.
export class RetireVehicleDto {
  @IsIn(RETIRE_STOCK_HANDLING)
  stockHandling!: RetireStockHandling;

  /** Warehouse (e.g. Teilelager) the remaining parts go back to; required for RETURN_TO_WAREHOUSE. */
  @ValidateIf((dto: RetireVehicleDto) => dto.stockHandling === "RETURN_TO_WAREHOUSE")
  @IsString()
  @MaxLength(36)
  warehouseLocationId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  note?: string;
}
