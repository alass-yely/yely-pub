"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddOrganizationLeadsTable1776124800000 = void 0;
const typeorm_1 = require("typeorm");
class AddOrganizationLeadsTable1776124800000 {
    name = 'AddOrganizationLeadsTable1776124800000';
    async up(queryRunner) {
        const hasTable = await queryRunner.hasTable('organization_leads');
        if (hasTable) {
            return;
        }
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'organization_leads',
            columns: [
                {
                    name: 'id',
                    type: 'uuid',
                    isPrimary: true,
                    default: 'gen_random_uuid()',
                },
                {
                    name: 'createdAt',
                    type: 'timestamptz',
                    default: 'now()',
                },
                {
                    name: 'updatedAt',
                    type: 'timestamptz',
                    default: 'now()',
                },
                {
                    name: 'deletedAt',
                    type: 'timestamptz',
                    isNullable: true,
                },
                {
                    name: 'organization_name',
                    type: 'varchar',
                    length: '150',
                },
                {
                    name: 'contact_name',
                    type: 'varchar',
                    length: '150',
                },
                {
                    name: 'phone',
                    type: 'varchar',
                    length: '30',
                },
                {
                    name: 'email',
                    type: 'varchar',
                    length: '150',
                    isNullable: true,
                },
                {
                    name: 'fleet_size',
                    type: 'integer',
                    isNullable: true,
                },
                {
                    name: 'status',
                    type: 'varchar',
                    length: '30',
                    default: `'RECEIVED'`,
                },
            ],
        }));
        await queryRunner.createIndex('organization_leads', new typeorm_1.TableIndex({
            name: 'idx_organization_leads_status',
            columnNames: ['status'],
        }));
    }
    async down(queryRunner) {
        const hasTable = await queryRunner.hasTable('organization_leads');
        if (!hasTable) {
            return;
        }
        await queryRunner.dropTable('organization_leads', true);
    }
}
exports.AddOrganizationLeadsTable1776124800000 = AddOrganizationLeadsTable1776124800000;
//# sourceMappingURL=1776124800000-AddOrganizationLeadsTable.js.map