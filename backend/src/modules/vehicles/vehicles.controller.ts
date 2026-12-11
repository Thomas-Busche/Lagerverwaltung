import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from "@nestjs/common";
import type { Request } from "express";

import { Permissions } from "../access-control/decorators/permissions.decorator";
import { PermissionsGuard } from "../access-control/guards/permissions.guard";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";

import { CreateVehicleDto } from "./dto/create-vehicle.dto";
import { ReplaceVehicleDto } from "./dto/replace-vehicle.dto";
import { RetireVehicleDto } from "./dto/retire-vehicle.dto";
import { UpdateVehicleDto } from "./dto/update-vehicle.dto";
import { Vehicle } from "./entities/vehicle.entity";
import { VehiclesService } from "./vehicles.service";

@Controller("vehicles")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Get()
  @Permissions("vehicles.view")
  findAll(@Req() req: Request, @Query("includeArchived") includeArchived?: string): Promise<Vehicle[]> {
    return this.vehiclesService.findAll(req.user?.branchId, includeArchived === "true");
  }

  @Get(":id")
  @Permissions("vehicles.view")
  findOne(@Req() req: Request, @Param("id") id: string): Promise<Vehicle | null> {
    return this.vehiclesService.findOne(id, req.user?.branchId);
  }

  @Post()
  @Permissions("vehicles.create")
  create(@Body() data: CreateVehicleDto, @Req() req: Request) {
    // Super-admin (branchId null in token) picks the target branch; everyone else is pinned to their own.
    // vehicles.branchId is NOT NULL (migration 1741000000001), so a missing branch must fail with a clear 400
    // instead of a 500 from the database.
    const branchId = req.user?.branchId ?? data.branchId ?? null;
    if (!branchId) {
      throw new BadRequestException("Bitte eine Niederlassung für das Fahrzeug wählen.");
    }
    return this.vehiclesService.create({ licensePlate: data.licensePlate, description: data.description }, branchId);
  }

  /** Fahrzeugwechsel: new vehicle takes over stock and technicians, the old one is archived. */
  @Post(":id/replace")
  @Permissions("vehicles.create", "vehicles.edit", "stock.manage")
  replace(@Req() req: Request, @Param("id") id: string, @Body() data: ReplaceVehicleDto) {
    return this.vehiclesService.replace(id, data, req.user?.branchId, req.user?.id ?? null);
  }

  /** Stilllegen: archive without successor; parts go back to a warehouse or stay on the vehicle. */
  @Post(":id/retire")
  @Permissions("vehicles.edit", "stock.manage")
  retire(@Req() req: Request, @Param("id") id: string, @Body() data: RetireVehicleDto) {
    return this.vehiclesService.retire(id, data, req.user?.branchId, req.user?.id ?? null);
  }

  @Patch(":id")
  @Permissions("vehicles.edit")
  update(@Req() req: Request, @Param("id") id: string, @Body() data: UpdateVehicleDto) {
    return this.vehiclesService.update(id, data, req.user?.branchId);
  }

  @Delete(":id")
  @Permissions("vehicles.delete")
  remove(@Req() req: Request, @Param("id") id: string) {
    return this.vehiclesService.remove(id, req.user?.branchId);
  }
}
