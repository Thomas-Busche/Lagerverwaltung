import { MigrationInterface, QueryRunner } from "typeorm";

// Inventory sessions without a branch were visible to every branch.
// Each session now belongs to one branch: derive it from the assigned users, the users who
// counted and the vehicles/warehouses of its lines. Sessions with no or several branches stay
// unassigned and are then only visible to the super admin.
export class AssignInventorySessionBranch1756200000000 implements MigrationInterface {
  name = "AssignInventorySessionBranch1756200000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    const sessions = (await queryRunner.query(
      "SELECT `id`, `assignedUserIds` FROM `inventory_sessions` WHERE `branchId` IS NULL",
    )) as Array<{ id: string; assignedUserIds: unknown }>;
    for (const session of sessions) {
      const branchIds = new Set<string>();
      const assigned = InventorySessionBranchHelper.parseIds(session.assignedUserIds);
      if (assigned.length) {
        const rows = (await queryRunner.query(
          `SELECT \`branchId\` FROM \`users\` WHERE \`id\` IN (${assigned.map(() => "?").join(",")})`,
          assigned,
        )) as Array<{ branchId: string | null }>;
        rows.forEach((row) => row.branchId && branchIds.add(row.branchId));
      }
      const lineRows = (await queryRunner.query(
        `SELECT u.\`branchId\` FROM \`inventory_lines\` il JOIN \`users\` u ON u.\`id\` = il.\`countedByUserId\` WHERE il.\`sessionId\` = ?
         UNION SELECT v.\`branchId\` FROM \`inventory_lines\` il JOIN \`vehicles\` v ON v.\`id\` = il.\`vehicleId\` WHERE il.\`sessionId\` = ?
         UNION SELECT l.\`branchId\` FROM \`inventory_lines\` il JOIN \`locations\` l ON l.\`id\` = il.\`locationId\` WHERE il.\`sessionId\` = ?`,
        [session.id, session.id, session.id],
      )) as Array<{ branchId: string | null }>;
      lineRows.forEach((row) => row.branchId && branchIds.add(row.branchId));
      if (branchIds.size === 1) {
        await queryRunner.query("UPDATE `inventory_sessions` SET `branchId` = ? WHERE `id` = ?", [
          [...branchIds][0],
          session.id,
        ]);
      }
    }
  }

  public async down(): Promise<void> {
    // Data fix, not reverted.
  }
}

class InventorySessionBranchHelper {
  // assignedUserIds is stored as JSON array or as comma separated text, depending on the column history.
  static parseIds(value: unknown): string[] {
    if (!value) return [];
    if (Array.isArray(value)) return value.filter((id): id is string => typeof id === "string");
    const text = String(value).trim();
    if (text.startsWith("[")) {
      try {
        const parsed: unknown = JSON.parse(text);
        return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
      } catch {
        return [];
      }
    }
    return text.split(",").map((id) => id.trim()).filter(Boolean);
  }
}
