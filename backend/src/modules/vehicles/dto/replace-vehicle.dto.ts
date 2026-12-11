import { IsNotEmpty, IsString, MaxLength } from "class-validator";

// The new vehicle of "Fahrzeug ersetzen"; it always belongs to the branch of the old one.
export class ReplaceVehicleDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  licensePlate!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  description!: string;
}
