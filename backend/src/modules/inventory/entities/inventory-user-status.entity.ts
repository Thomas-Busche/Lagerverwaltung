import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, Unique } from "typeorm";

import { InventorySession } from "./inventory-session.entity";

export enum InventoryUserStatusState {
  DRAFT = "DRAFT",
  SUBMITTED = "SUBMITTED",
}

/**
 * Per-user progress within an inventory session. A user's scope is their vehicle and/or
 * their assigned warehouses, so warehouse users get the same "submit → review → book"
 * workflow that vehicles already have via InventoryVehicleStatus.
 */
@Entity({ name: "inventory_user_status" })
@Unique(["session", "userId"])
export class InventoryUserStatus {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @ManyToOne(() => InventorySession, { onDelete: "CASCADE" })
  session!: InventorySession;

  // Soft reference to users.id (no FK): users are anonymized, never hard-deleted.
  @Column({ type: "char", length: 36 })
  userId!: string;

  @Column({ type: "enum", enum: InventoryUserStatusState, default: InventoryUserStatusState.DRAFT })
  status!: InventoryUserStatusState;

  @Column({ type: "varchar", length: 128, nullable: true })
  submittedBy!: string | null;

  @Column({ type: "datetime", nullable: true })
  submittedAt!: Date | null;

  @Column({ type: "varchar", length: 128, nullable: true })
  bookedBy!: string | null;

  @Column({ type: "datetime", nullable: true })
  bookedAt!: Date | null;
}
