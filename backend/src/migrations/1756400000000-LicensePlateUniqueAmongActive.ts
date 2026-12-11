import { MigrationInterface, QueryRunner } from "typeorm";

// A licence plate only has to be unique among active vehicles of a branch: a plate can come back
// years later on another vehicle while the archived vehicle keeps it for its old inventories.
// MySQL has no partial indexes, so a stored generated column holds the plate only while the vehicle
// is active (NULL once archived; NULLs never collide in a unique index).
export class LicensePlateUniqueAmongActive1756400000000 implements MigrationInterface {
  name = "LicensePlateUniqueAmongActive1756400000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    if (!(await queryRunner.hasColumn("vehicles", "activeLicensePlate"))) {
      await queryRunner.query(
        "ALTER TABLE `vehicles` ADD COLUMN `activeLicensePlate` varchar(20) " +
          "GENERATED ALWAYS AS (IF(`archivedAt` IS NULL, `licensePlate`, NULL)) STORED",
      );
    }
    // Create the new index first: it starts with branchId, so the branch FK can use it once the old
    // (branchId, licensePlate) index is gone (MySQL refuses to drop the only index an FK relies on).
    await queryRunner.query(
      "CREATE UNIQUE INDEX `IDX_vehicles_branch_activeLicensePlate` ON `vehicles` (`branchId`, `activeLicensePlate`)",
    );
    await this.dropUniquePlateIndexes(queryRunner);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Fails if a plate was reused meanwhile; then rename one of the duplicates first.
    await queryRunner.query(
      "CREATE UNIQUE INDEX `IDX_vehicles_branch_licensePlate` ON `vehicles` (`branchId`, `licensePlate`)",
    );
    await queryRunner.query("DROP INDEX `IDX_vehicles_branch_activeLicensePlate` ON `vehicles`");
    await queryRunner.query("ALTER TABLE `vehicles` DROP COLUMN `activeLicensePlate`");
  }

  /** Drops every unique index that covers licensePlate (per branch or, on some installs, global). */
  private async dropUniquePlateIndexes(queryRunner: QueryRunner): Promise<void> {
    const rows = (await queryRunner.query(
      `SELECT DISTINCT INDEX_NAME AS indexName FROM information_schema.STATISTICS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vehicles' AND NON_UNIQUE = 0
          AND COLUMN_NAME = 'licensePlate' AND INDEX_NAME <> 'PRIMARY'`,
    )) as Array<{ indexName: string }>;
    for (const row of rows) {
      await queryRunner.query(`DROP INDEX \`${row.indexName}\` ON \`vehicles\``);
    }
  }
}
