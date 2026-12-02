import { MigrationInterface, QueryRunner } from "typeorm";

// Records which user captured an inventory line. Nullable: lines recorded before
// this migration have no user and are shown as "Unbekannt" in the UI.
export class AddCountedByUserToInventoryLines1755900000000 implements MigrationInterface {
  name = "AddCountedByUserToInventoryLines1755900000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    if (await queryRunner.hasColumn("inventory_lines", "countedByUserId")) {
      return;
    }
    await queryRunner.query(
      `ALTER TABLE \`inventory_lines\` ADD COLUMN \`countedByUserId\` char(36) NULL DEFAULT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    if (!(await queryRunner.hasColumn("inventory_lines", "countedByUserId"))) {
      return;
    }
    await queryRunner.query(`ALTER TABLE \`inventory_lines\` DROP COLUMN \`countedByUserId\``);
  }
}
