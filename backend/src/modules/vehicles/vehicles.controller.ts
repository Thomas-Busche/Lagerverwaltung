import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import type { Request } from "express";

import { Permissions } from "../access-control/decorators/permissions.decorator";
import { PermissionsGuard } from "../access-control/guards/permissions.guard";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";

import { CreateVehicleDto } from "./dto/create-vehicle.dto";
import { UpdateVehicleDto } from "./dto/update-vehicle.dto";
import { Vehicle } from "./entities/vehicle.entity";
import { VehiclesService } from "./vehicles.service";

@Controller("vehicles")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Get()
  @Permissions("vehicles.view")
  findAll(@Req() req: Request): Promise<Vehicle[]> {
    return this.vehiclesService.findAll(req.user?.branchId);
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
