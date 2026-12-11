import { MigrationInterface, QueryRunner } from "typeorm";

// "Fahrzeug ersetzen": the old vehicle is archived instead of deleted, so inventories that ran on it
// keep their vehicle. replacedByVehicleId links it to its successor (soft reference, no FK, like
// users.vehicleId) so offline bookings on the old vehicle and per-user inventory scopes can follow it.
export class AddVehicleReplacement1756300000000 implements MigrationInterface {
  name = "AddVehicleReplacement1756300000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    if (!(await queryRunner.hasColumn("vehicles", "archivedAt"))) {
      await queryRunner.query(`ALTER TABLE \`vehicles\` ADD COLUMN \`archivedAt\` datetime NULL DEFAULT NULL`);
    }
    if (!(await queryRunner.hasColumn("vehicles", "replacedByVehicleId"))) {
      await queryRunner.query(`ALTER TABLE \`vehicles\` ADD COLUMN \`replacedByVehicleId\` char(36) NULL DEFAULT NULL`);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    if (await queryRunner.hasColumn("vehicles", "replacedByVehicleId")) {
      await queryRunner.query(`ALTER TABLE \`vehicles\` DROP COLUMN \`replacedByVehicleId\``);
    }
    if (await queryRunner.hasColumn("vehicles", "archivedAt")) {
      await queryRunner.query(`ALTER TABLE \`vehicles\` DROP COLUMN \`archivedAt\``);
    }
  }
}
