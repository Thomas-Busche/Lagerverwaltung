import { MigrationInterface, QueryRunner } from "typeorm";

// Per-user status within an inventory session (submit / book / reopen per user).
export class CreateInventoryUserStatus1756000000000 implements MigrationInterface {
  name = "CreateInventoryUserStatus1756000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    if (await queryRunner.hasTable("inventory_user_status")) {
      return;
    }
    await queryRunner.query(`
      CREATE TABLE \`inventory_user_status\` (
        \`id\` char(36) NOT NULL,
        \`sessionId\` char(36) NOT NULL,
        \`userId\` char(36) NOT NULL,
        \`status\` enum('DRAFT', 'SUBMITTED') NOT NULL DEFAULT 'DRAFT',
        \`submittedBy\` varchar(128) NULL,
        \`submittedAt\` datetime NULL,
        \`bookedBy\` varchar(128) NULL,
        \`bookedAt\` datetime NULL,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`idx_inventory_user_status_session_user\` (\`sessionId\`, \`userId\`),
        CONSTRAINT \`fk_inventory_user_status_session\` FOREIGN KEY (\`sessionId\`) REFERENCES \`inventory_sessions\`(\`id\`) ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS \`inventory_user_status\``);
  }
}
