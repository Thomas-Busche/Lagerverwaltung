import { MigrationInterface, QueryRunner } from "typeorm";

// Vehicle inventory lines for items that are not on the vehicle took the warehouse stock as expected quantity.
// Booking then tried to book out stock the vehicle never had ("Nicht genug Bestand auf dem Fahrzeug").
// Reset those lines to 0 when the vehicle has no stock of the item and nothing moved on it since counting.
// Only open sessions and lines that were not booked yet are touched.
export class FixVehicleInventoryExpectedQuantity1756100000000 implements MigrationInterface {
  name = "FixVehicleInventoryExpectedQuantity1756100000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE \`inventory_lines\` il
      INNER JOIN \`inventory_sessions\` s ON s.\`id\` = il.\`sessionId\`
      SET il.\`expectedQuantity\` = 0
      WHERE il.\`vehicleId\` IS NOT NULL
        AND il.\`bookedDelta\` IS NULL
        AND il.\`expectedQuantity\` > 0
        AND s.\`status\` <> 'FINALIZED'
        AND COALESCE((
          SELECT SUM(sl.\`quantity\`) FROM \`stock_levels\` sl
          WHERE sl.\`itemId\` = il.\`itemId\` AND sl.\`vehicleId\` = il.\`vehicleId\`
        ), 0) = 0
        AND NOT EXISTS (
          SELECT 1 FROM \`stock_movements\` sm
          WHERE sm.\`itemId\` = il.\`itemId\` AND sm.\`vehicleId\` = il.\`vehicleId\`
            AND sm.\`isVoided\` = 0 AND sm.\`occurredAt\` >= il.\`createdAt\`
        )
    `);
  }

  public async down(): Promise<void> {
    // Data fix, the wrong values are not restored.
  }
}
