import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Patch,
  Param,
  ParseUUIDPipe,
  Query,
  Req,
  Res,
  UnauthorizedException,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { Request } from "express";
import type { Response } from "express";

import { buildContentDisposition } from "../../common/utils/content-disposition.util";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { ExportService } from "../reports/export.service";
import { StockService } from "../stock/stock.service";
import { UsersService } from "../users/users.service";

import { CompleteInventoryDto } from "./dto/complete-inventory.dto";
import { FinalizeInventoryDto } from "./dto/finalize-inventory.dto";
import { RecordInventoryLineDto } from "./dto/record-inventory-line.dto";
import { RemoveVehicleStockDto } from "./dto/remove-vehicle-stock.dto";
import { StartInventoryDto } from "./dto/start-inventory.dto";
import { SubmitInventoryDto } from "./dto/submit-inventory.dto";
import { VehicleStatusDto } from "./dto/vehicle-status.dto";
import type { InventorySession } from "./entities/inventory-session.entity";
import type { InventoryVehicleStatusState } from "./entities/inventory-vehicle-status.entity";
import { InventoryTemplateService, type InventoryTemplateUpload } from "./inventory-template.service";
import { InventoryUserScopeService, type InventoryRequester } from "./inventory-user-scope.service";
import { InventoryService } from "./inventory.service";

@Controller("inventory")
@UseGuards(JwtAuthGuard, RolesGuard)
export class InventoryController {
  constructor(
    private readonly inventoryService: InventoryService,
    private readonly exportService: ExportService,
    private readonly templateService: InventoryTemplateService,
    private readonly usersService: UsersService,
    private readonly stockService: StockService,
    private readonly userScopeService: InventoryUserScopeService,
  ) {}

  @Get()
  @Roles("MANAGER", "WAREHOUSE", "TECHNICIAN")
  async findSessions(@Req() req: Request) {
    const isManager = req.user?.role === "MANAGER";
    const sessions = await this.inventoryService.findSessions(req.user?.branchId, req.user?.id, isManager);
    return sessions.map((session) => ({
      ...session,
      vehicleStatuses: this.visibleVehicleItems(session.vehicleStatuses ?? [], req, (vs) => vs.vehicle?.id),
    }));
  }

  /**
   * Liefert eine einzelne Session inkl. voller Zeilen (im Gegensatz zur Listenansicht,
   * die aus Performance-Gründen nur linesCount liefert).
   */
  @Get("sessions/:sessionId")
  @Roles("MANAGER", "WAREHOUSE", "TECHNICIAN")
  async getSessionById(@Param("sessionId") sessionId: string, @Req() req: Request) {
    const session = await this.inventoryService.findSessionById(sessionId, req.user?.branchId);
    if (!session) {
      throw new BadRequestException("Session nicht gefunden");
    }

    const isManager = req.user?.role === "MANAGER";
    const requestingUserId = req.user?.id;
    const isVisible =
      isManager ||
      !session.assignedUserIds?.length ||
      (!!requestingUserId && session.assignedUserIds.includes(requestingUserId));

    if (!isVisible) {
      throw new BadRequestException("Session nicht gefunden");
    }

    // Users only see the positions of their own vehicle/warehouse, not those of colleagues.
    session.lines = await this.userScopeService.getVisibleLines(session, this.toRequester(req));
    session.vehicleStatuses = this.visibleVehicleItems(session.vehicleStatuses ?? [], req, (vs) => vs.vehicle?.id);
    return session;
  }

  @Post("start")
  @Roles("MANAGER")
  startSession(@Body() dto: StartInventoryDto, @Req() req: Request) {
    return this.inventoryService.startSession({ ...dto, branchId: req.user?.branchId });
  }

  @Post("line")
  @Roles("MANAGER", "WAREHOUSE", "TECHNICIAN")
  async recordLine(@Body() dto: RecordInventoryLineDto, @Req() req: Request) {
    if (!dto.vehicleId && req.user?.id) {
      await this.userScopeService.ensureUserScopeEditable(dto.sessionId, req.user.id);
    }
    return this.inventoryService.recordLine(dto, req.user?.branchId, req.user?.id);
  }

  @Post("remove-vehicle-stock")
  @Roles("MANAGER", "WAREHOUSE", "TECHNICIAN")
  async removeVehicleStock(@Body() dto: RemoveVehicleStockDto, @Req() req: Request) {
    return this.inventoryService.removeVehicleStock(dto, req.user?.branchId);
  }

  @Post("complete")
  @Roles("MANAGER", "WAREHOUSE", "TECHNICIAN")
  completeSession(@Body() dto: CompleteInventoryDto, @Req() req: Request) {
    return this.inventoryService.completeSession(dto, req.user?.branchId);
  }

  @Patch("sessions/:sessionId/submit")
  @Roles("MANAGER", "WAREHOUSE", "TECHNICIAN")
  submitSession(
    @Param("sessionId") sessionId: string,
    @Body() body: SubmitInventoryDto,
    @Req() req: Request,
  ) {
    const user = req.user;
    const username = user?.username ?? "Unknown";
    const userRole: string = user?.role ?? "";

    // Sicherheit: applyAdjustments darf nur von Managern gesetzt werden.
    // Techniker/Warehouse reichen nur zur Prüfung ein — der Manager bucht die Differenzen.
    // Warehouse users without a vehicle submit only their own warehouse scope instead of
    // locking the whole session for everybody else.
    const isWarehouseScopeSubmit =
      !!user &&
      userRole !== "MANAGER" &&
      userRole !== "TECHNICIAN" &&
      !body.vehicleId && !user.vehicleId && (user.locationIds?.length ?? 0) > 0;
    if (isWarehouseScopeSubmit) {
      return this.userScopeService.submitOwnWarehouseScope(sessionId, this.toRequester(req));
    }

    const securedBody: SubmitInventoryDto = {
      ...body,
      applyAdjustments: userRole === "MANAGER" ? (body.applyAdjustments ?? false) : false,
    };

    return this.inventoryService.submitSession(sessionId, username, user, securedBody);
  }

  @Patch("sessions/:sessionId/reopen")
  @Roles("MANAGER")
  reopenSession(@Param("sessionId") sessionId: string, @Req() req: Request) {
    const username = req.user?.username ?? "Unknown";
    return this.inventoryService.reopenSession(sessionId, username, req.user?.branchId);
  }

  @Patch("sessions/:sessionId/vehicle-reopen/:vehicleId")
  @Roles("MANAGER")
  reopenVehicle(
    @Param("sessionId") sessionId: string,
    @Param("vehicleId") vehicleId: string,
    @Req() req: Request,
  ) {
    const username = req.user?.username ?? "Unknown";
    return this.inventoryService.reopenVehicle(sessionId, vehicleId, username, req.user?.branchId);
  }

  @Patch("sessions/:sessionId/finalize")
  @Roles("MANAGER")
  finalizeSession(
    @Param("sessionId") sessionId: string,
    @Body() body: FinalizeInventoryDto,
    @Req() req: Request,
  ) {
    const username = req.user?.username ?? "Unknown";
    return this.inventoryService.finalizeSession(sessionId, username, body, req.user?.branchId);
  }

  @Get("sessions/:sessionId/user-statuses")
  @Roles("MANAGER")
  getUserStatuses(@Param("sessionId") sessionId: string, @Req() req: Request) {
    return this.userScopeService.getUserStatuses(sessionId, req.user?.branchId ?? null);
  }

  /** Differences and not yet counted items of one user; non-managers only for themselves. */
  @Get("sessions/:sessionId/users/:userId/review")
  @Roles("MANAGER", "WAREHOUSE", "TECHNICIAN")
  getUserReview(
    @Param("sessionId") sessionId: string,
    @Param("userId", new ParseUUIDPipe()) userId: string,
    @Req() req: Request,
  ) {
    return this.userScopeService.getUserReview(sessionId, userId, this.toRequester(req));
  }

  @Patch("sessions/:sessionId/users/:userId/book")
  @Roles("MANAGER")
  bookUserScope(
    @Param("sessionId") sessionId: string,
    @Param("userId", new ParseUUIDPipe()) userId: string,
    @Req() req: Request,
  ) {
    return this.userScopeService.bookUserScope(sessionId, userId, this.toRequester(req));
  }

  @Patch("sessions/:sessionId/users/:userId/reopen")
  @Roles("MANAGER")
  reopenUserScope(
    @Param("sessionId") sessionId: string,
    @Param("userId", new ParseUUIDPipe()) userId: string,
    @Req() req: Request,
  ) {
    return this.userScopeService.reopenUserScope(sessionId, userId, this.toRequester(req));
  }

  @Get(":sessionId/export")
  @Roles("MANAGER", "WAREHOUSE", "TECHNICIAN")
  async exportSession(
    @Param("sessionId") sessionId: string,
    @Req() req: Request,
    @Res() res: Response,
    @Query("format") format: 'csv' | 'pdf' | 'xlsx' = 'csv',
    @Query("vehicleId") vehicleId?: string,
    @Query("technicianId") technicianId?: string,
  ) {
    const session = await this.inventoryService.findSessionById(sessionId, req.user?.branchId);

    if (!session) {
      res.status(404).send('Session not found');
      return;
    }

    // Non-managers may only export their own scope, not other users'.
    const isManager = req.user?.role === "MANAGER";
    if (!isManager) {
      session.lines = await this.userScopeService.getVisibleLines(session, this.toRequester(req));
    }
    const exportUserId = !isManager && technicianId ? req.user?.id : technicianId;
    const { filteredSession, appliedFilter } = await this.filterSessionLines(
      session,
      vehicleId,
      exportUserId,
    );

    if (appliedFilter && (filteredSession.lines?.length ?? 0) === 0) {
      res
        .status(404)
        .send("Keine Inventurpositionen für das ausgewählte Fahrzeug bzw. den Benutzer gefunden.");
      return;
    }
    
    if (format === 'csv') {
      const csvBuffer = this.exportService.exportInventoryToCsv(filteredSession);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', buildContentDisposition('attachment', `inventur_${session.name.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`));
      res.send(csvBuffer);
    } else if (format === 'xlsx') {
      const xlsxBuffer = await this.templateService.renderSessionToXlsx(filteredSession);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', buildContentDisposition('attachment', `inventur_${session.name.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`));
      res.send(xlsxBuffer);
    } else {
      const pdfBuffer = await this.exportService.exportInventoryToPdf(filteredSession);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', buildContentDisposition('attachment', `inventur_${session.name.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`));
      res.send(pdfBuffer);
    }
  }

  @Get(":sessionId/export-protocol")
  @Roles("MANAGER", "WAREHOUSE", "TECHNICIAN")
  async exportInventoryProtocol(
    @Param("sessionId") sessionId: string,
    @Req() req: Request,
    @Query("format") format: "csv" | "pdf" | "xlsx" = "csv",
    @Res() res: Response,
  ) {
    const session = await this.inventoryService.getSessionForExport(sessionId, req.user?.branchId);
    const movements = await this.stockService.findMovementsBySource(`inventory:${sessionId}`);

    if (format === "pdf") {
      const pdf = await this.exportService.exportInventoryProtocolPdf(session, movements);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", buildContentDisposition("attachment", `inventur_protokoll_${session.name}.pdf`));
      return res.send(pdf);
    }

    if (format === "xlsx") {
      const xlsx = await this.exportService.exportInventoryProtocolXlsx(session, movements);
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", buildContentDisposition("attachment", `inventur_protokoll_${session.name}.xlsx`));
      return res.send(xlsx);
    }

    const csv = this.exportService.exportInventoryProtocolCsv(session, movements);
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", buildContentDisposition("attachment", `inventur_protokoll_${session.name}.csv`));
    return res.send(csv);
  }

  @Get("sessions/:sessionId/differences")
  @Roles("MANAGER", "WAREHOUSE", "TECHNICIAN")
  async getSessionDifferences(@Param("sessionId") sessionId: string, @Req() req: Request) {
    const user = req.user;
    if (user?.role === "MANAGER") {
      return this.inventoryService.getSessionDifferences(sessionId, user);
    }
    const session = await this.inventoryService.findSessionById(sessionId, user?.branchId);
    if (!session) {
      throw new BadRequestException("Session nicht gefunden");
    }
    const visibleLines = await this.userScopeService.getVisibleLines(session, this.toRequester(req));
    return this.inventoryService.getSessionDifferences(
      sessionId,
      user,
      undefined,
      new Set(visibleLines.map((line) => line.id)),
    );
  }

  @Get("sessions/:sessionId/vehicle-statuses")
  @Roles("MANAGER", "WAREHOUSE", "TECHNICIAN")
  async getVehicleStatuses(@Param("sessionId") sessionId: string, @Req() req: Request): Promise<VehicleStatusDto[]> {
    const session = await this.inventoryService.findSessionById(sessionId, req.user?.branchId);
    if (!session) {
      throw new BadRequestException("Session not found");
    }

    const vehicleMap: VehicleStatusDto[] = (session.vehicleStatuses || []).map((vs) => ({
      vehicleId: vs.vehicle?.id || "",
      vehicleLabel: vs.vehicle?.licensePlate || vs.vehicle?.description || "Fahrzeug",
      status: vs.status,
      submittedBy: vs.submittedBy,
      submittedAt: vs.submittedAt,
      adjustmentsApplied: vs.adjustmentsApplied,
    }));

    // Ensure vehicles present in lines but not yet in status table appear as DRAFT
    const lineVehicles = Array.from(new Set((session.lines || []).map((l) => l.vehicle?.id).filter(Boolean))) as string[];
    for (const vid of lineVehicles) {
      const exists = vehicleMap.find((v) => v.vehicleId === vid);
      if (!exists) {
        const vehicle = session.lines.find((l) => l.vehicle?.id === vid)?.vehicle;
        vehicleMap.push({
          vehicleId: vid,
          vehicleLabel: vehicle?.licensePlate || vehicle?.description || "Fahrzeug",
          status: "DRAFT" as InventoryVehicleStatusState,
          submittedBy: null,
          submittedAt: null,
          adjustmentsApplied: false,
        });
      }
    }

    return this.visibleVehicleItems(vehicleMap, req, (status) => status.vehicleId);
  }

  @Delete("line/:lineId")
  @Roles("MANAGER", "WAREHOUSE", "TECHNICIAN")
  async deleteLine(@Param("lineId") lineId: string, @Req() req: Request) {
    if (req.user?.id) {
      await this.userScopeService.ensureLineEditableBy(lineId, req.user.id);
    }
    return this.inventoryService.deleteLine(lineId, req.user?.branchId);
  }

  @Delete("session/:sessionId")
  @Roles("MANAGER")
  deleteSession(
    @Param("sessionId") sessionId: string,
    @Req() req: Request,
    @Query("force") force?: string,
  ) {
    const isSuperAdmin = req.user?.role === "MANAGER" && req.user?.branchId === null;
    const forceDelete = force === "true" && isSuperAdmin;
    return this.inventoryService.deleteSession(sessionId, req.user?.branchId, forceDelete);
  }

  @Get("template/meta")
  @Roles("MANAGER")
  async templateMeta() {
    const meta = await this.templateService.getTemplateMeta();
    return {
      hasTemplate: Boolean(meta),
      meta,
      placeholders: this.templateService.getPlaceholderLegend(),
    };
  }

  @Get("template/download")
  @Roles("MANAGER")
  async downloadTemplate(@Res() res: Response) {
    const { buffer, meta } = await this.templateService.downloadTemplate();
    res.setHeader("Content-Type", meta.mimeType || "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", buildContentDisposition("attachment", meta.filename || "inventur_template.xlsx"));
    res.send(buffer);
  }

  @Post("template")
  @Roles("MANAGER")
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: 10 * 1024 * 1024 } }))
  uploadTemplate(@UploadedFile() file: InventoryTemplateUpload, @Req() req: Request) {
    const uploadedBy = req.user?.username ?? "Unbekannt";
    return this.templateService.saveTemplate(file, uploadedBy);
  }

  @Delete("template")
  @Roles("MANAGER")
  clearTemplate() {
    return this.templateService.deleteTemplate().then(() => ({ success: true }));
  }



  private async filterSessionLines(
    session: InventorySession,
    vehicleId?: string,
    userId?: string,
  ) {
    if (vehicleId) {
      const filteredLines = (session.lines ?? []).filter((line) => line.vehicle?.id === vehicleId);
      return { filteredSession: { ...session, lines: filteredLines }, appliedFilter: true };
    }

    if (!userId) {
      return { filteredSession: session, appliedFilter: false };
    }

    const filteredLines = await this.userScopeService.getLinesForUser(session, userId);
    return { filteredSession: { ...session, lines: filteredLines }, appliedFilter: true };
  }

  /** Only managers see the status of all vehicles. Others see at most their own vehicle (warehouse users none). */
  private visibleVehicleItems<T>(items: T[], req: Request, vehicleIdOf: (item: T) => string | null | undefined): T[] {
    if (req.user?.role === "MANAGER") return items;
    const ownVehicleId = req.user?.vehicleId ?? null;
    return ownVehicleId ? items.filter((item) => vehicleIdOf(item) === ownVehicleId) : [];
  }

  private toRequester(req: Request): InventoryRequester {
    if (!req.user) {
      throw new UnauthorizedException();
    }
    return {
      id: req.user.id,
      username: req.user.username,
      role: req.user.role,
      branchId: req.user.branchId,
    };
  }
}
