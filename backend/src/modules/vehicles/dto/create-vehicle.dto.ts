import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

// Lengths mirror the Vehicle entity columns.
export class CreateVehicleDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  licensePlate!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  description!: string;

  // Only honoured for super-admins (no branch in token); ignored for everyone else.
  // Not @IsUUID: the default branch has the fixed id 00000000-0000-0000-0000-000000000001, which is no valid UUID version.
  @IsOptional()
  @IsString()
  @MaxLength(36)
  branchId?: string;
}
