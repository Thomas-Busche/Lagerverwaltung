import { BadRequestException, Body, Controller, Get, Post, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import type { PushSubscription } from "web-push";

import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";

import { NotificationsService } from "./notifications.service";

@Controller("notifications")
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get("public-key")
  async getPublicKey() {
    const publicKey = await this.notificationsService.getPublicKey();
    return { publicKey };
  }

  @Post("subscribe")
  async subscribe(@Req() req: Request, @Body() body: { subscription: PushSubscription }) {
    const userId = req.user?.id;
    if (!userId || !body?.subscription) {
      return { success: false };
    }
    await this.notificationsService.saveSubscription(userId, body.subscription);
    return { success: true };
  }

  /** Called when a user without a vehicle takes over a device: no restock pushes there anymore. */
  @Post("unsubscribe")
  async unsubscribe(@Body() body: { endpoint?: unknown }) {
    if (typeof body?.endpoint !== "string" || !body.endpoint.startsWith("https://")) {
      throw new BadRequestException("endpoint fehlt");
    }
    await this.notificationsService.removeEndpoint(body.endpoint);
    return { success: true };
  }
}
