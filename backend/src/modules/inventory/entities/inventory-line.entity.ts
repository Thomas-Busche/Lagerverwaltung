import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";

import { Item } from "../../items/entities/item.entity";
import { Location } from "../../locations/entities/location.entity";
import { Vehicle } from "../../vehicles/entities/vehicle.entity";

import { InventorySession } from "./inventory-session.entity";

@Entity({ name: "inventory_lines" })
export class InventoryLine {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @ManyToOne(() => InventorySession, (session) => session.lines, {
    onDelete: "CASCADE",
  })
  session!: InventorySession;

  @ManyToOne(() => Item, { eager: false, onDelete: "CASCADE" })
  item!: Item;

  @ManyToOne(() => Vehicle, { eager: false, nullable: true, onDelete: "SET NULL" })
  vehicle!: Vehicle | null;

  @ManyToOne(() => Location, { nullable: true, onDelete: "SET NULL" })
  location!: Location | null;

  @Column({ type: "int" })
  countedQuantity!: number;

  @Column({ type: "int" })
  expectedQuantity!: number;

  @Column({ type: "int", nullable: true })
  bookedDelta!: number | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  note!: string | null;

  // Soft reference to users.id (no FK): users are anonymized, never hard-deleted,
  // and lines recorded before this column existed stay NULL ("Unbekannt").
  @Column({ type: "char", length: 36, nullable: true, default: null })
  countedByUserId!: string | null;

  // Not persisted: resolved from the current user record when a session is loaded,
  // so anonymized users automatically show their anonymized display name.
  countedByName?: string | null;
}
