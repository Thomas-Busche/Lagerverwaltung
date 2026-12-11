import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

import { Branch } from "../../branches/entities/branch.entity";

@Entity({ name: "vehicles" })
export class Vehicle {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ length: 20 })
  licensePlate!: string;

  @Column({ length: 120 })
  description!: string;

  @Column({ type: "char", length: 36, nullable: true })
  branchId!: string | null;

  /** Set when the vehicle was replaced: hidden from lists, kept for its inventories and history. */
  @Column({ type: "datetime", nullable: true, default: null })
  archivedAt!: Date | null;

  /** Successor after "Fahrzeug ersetzen" (soft reference, no FK). */
  @Column({ type: "char", length: 36, nullable: true, default: null })
  replacedByVehicleId!: string | null;

  /** Not persisted: last booking/inventory of an archived vehicle and when it may be deleted (10 years later). */
  lastActivityAt?: Date | null;
  purgeableAt?: Date | null;

  @ManyToOne(() => Branch, { nullable: true, onDelete: "RESTRICT", eager: false })
  @JoinColumn({ name: "branchId" })
  branch!: Branch | null;
}

