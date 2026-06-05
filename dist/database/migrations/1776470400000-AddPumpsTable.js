"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddPumpsTable1776470400000 = void 0;
const typeorm_1 = require("typeorm");
class AddPumpsTable1776470400000 {
    name = 'AddPumpsTable1776470400000';
    async up(queryRunner) {
        const existingTable = await queryRunner.getTable('pumps');
        if (!existingTable) {
            await queryRunner.createTable(new typeorm_1.Table({
                name: 'pumps',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                        generationStrategy: 'uuid',
                        default: 'uuid_generate_v4()',
                    },
                    {
                        name: 'station_id',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'label',
                        type: 'varchar',
                        length: '100',
                        isNullable: false,
                    },
                    {
                        name: 'pump_code',
                        type: 'varchar',
                        length: '30',
                        isNullable: false,
                    },
                    {
                        name: 'fuel_type',
                        type: 'varchar',
                        length: '30',
                        isNullable: true,
                    },
                    {
                        name: 'is_active',
                        type: 'boolean',
                        default: true,
                        isNullable: false,
                    },
                    {
                        name: 'createdAt',
                        type: 'timestamptz',
                        default: 'CURRENT_TIMESTAMP',
                        isNullable: false,
                    },
                    {
                        name: 'updatedAt',
                        type: 'timestamptz',
                        default: 'CURRENT_TIMESTAMP',
                        isNullable: false,
                    },
                ],
            }));
        }
        const table = await queryRunner.getTable('pumps');
        if (!table) {
            return;
        }
        if (!table.foreignKeys.some((fk) => fk.name === 'fk_pumps_station_id')) {
            await queryRunner.createForeignKey('pumps', new typeorm_1.TableForeignKey({
                name: 'fk_pumps_station_id',
                columnNames: ['station_id'],
                referencedTableName: 'stations',
                referencedColumnNames: ['id'],
                onDelete: 'RESTRICT',
                onUpdate: 'CASCADE',
            }));
        }
        if (!table.indices.some((index) => index.name === 'idx_pumps_station_id')) {
            await queryRunner.createIndex('pumps', new typeorm_1.TableIndex({
                name: 'idx_pumps_station_id',
                columnNames: ['station_id'],
            }));
        }
        if (!table.indices.some((index) => index.name === 'uq_pumps_station_id_pump_code')) {
            await queryRunner.createIndex('pumps', new typeorm_1.TableIndex({
                name: 'uq_pumps_station_id_pump_code',
                columnNames: ['station_id', 'pump_code'],
                isUnique: true,
            }));
        }
    }
    async down(queryRunner) {
        const table = await queryRunner.getTable('pumps');
        if (!table) {
            return;
        }
        if (table.indices.some((index) => index.name === 'uq_pumps_station_id_pump_code')) {
            await queryRunner.dropIndex('pumps', 'uq_pumps_station_id_pump_code');
        }
        if (table.indices.some((index) => index.name === 'idx_pumps_station_id')) {
            await queryRunner.dropIndex('pumps', 'idx_pumps_station_id');
        }
        const refreshedTable = await queryRunner.getTable('pumps');
        if (refreshedTable?.foreignKeys.some((fk) => fk.name === 'fk_pumps_station_id')) {
            await queryRunner.dropForeignKey('pumps', 'fk_pumps_station_id');
        }
        await queryRunner.dropTable('pumps');
    }
}
exports.AddPumpsTable1776470400000 = AddPumpsTable1776470400000;
//# sourceMappingURL=1776470400000-AddPumpsTable.js.map