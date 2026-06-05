"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddMissingSoftDeleteColumns1776902400000 = void 0;
const typeorm_1 = require("typeorm");
class AddMissingSoftDeleteColumns1776902400000 {
    name = 'AddMissingSoftDeleteColumns1776902400000';
    async up(queryRunner) {
        const pumpsTable = await queryRunner.getTable('pumps');
        if (pumpsTable && !pumpsTable.findColumnByName('deletedAt')) {
            await queryRunner.addColumn('pumps', new typeorm_1.TableColumn({
                name: 'deletedAt',
                type: 'timestamptz',
                isNullable: true,
            }));
        }
        const workSessionsTable = await queryRunner.getTable('station_work_sessions');
        if (workSessionsTable &&
            !workSessionsTable.findColumnByName('deletedAt')) {
            await queryRunner.addColumn('station_work_sessions', new typeorm_1.TableColumn({
                name: 'deletedAt',
                type: 'timestamptz',
                isNullable: true,
            }));
        }
    }
    async down(queryRunner) {
        const workSessionsTable = await queryRunner.getTable('station_work_sessions');
        if (workSessionsTable?.findColumnByName('deletedAt')) {
            await queryRunner.dropColumn('station_work_sessions', 'deletedAt');
        }
        const pumpsTable = await queryRunner.getTable('pumps');
        if (pumpsTable?.findColumnByName('deletedAt')) {
            await queryRunner.dropColumn('pumps', 'deletedAt');
        }
    }
}
exports.AddMissingSoftDeleteColumns1776902400000 = AddMissingSoftDeleteColumns1776902400000;
//# sourceMappingURL=1776902400000-AddMissingSoftDeleteColumns.js.map