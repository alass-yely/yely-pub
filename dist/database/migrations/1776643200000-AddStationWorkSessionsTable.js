"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddStationWorkSessionsTable1776643200000 = void 0;
const typeorm_1 = require("typeorm");
class AddStationWorkSessionsTable1776643200000 {
    name = 'AddStationWorkSessionsTable1776643200000';
    async up(queryRunner) {
        const existing = await queryRunner.getTable('station_work_sessions');
        if (!existing) {
            await queryRunner.createTable(new typeorm_1.Table({
                name: 'station_work_sessions',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                        generationStrategy: 'uuid',
                        default: 'uuid_generate_v4()',
                    },
                    { name: 'station_id', type: 'uuid', isNullable: false },
                    { name: 'pump_id', type: 'uuid', isNullable: false },
                    { name: 'user_id', type: 'uuid', isNullable: false },
                    {
                        name: 'status',
                        type: 'varchar',
                        length: '20',
                        isNullable: false,
                        default: "'OPEN'",
                    },
                    {
                        name: 'opened_at',
                        type: 'timestamptz',
                        isNullable: false,
                    },
                    {
                        name: 'closed_at',
                        type: 'timestamptz',
                        isNullable: true,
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
        const table = await queryRunner.getTable('station_work_sessions');
        if (!table) {
            return;
        }
        if (!table.foreignKeys.some((fk) => fk.name === 'fk_station_work_sessions_station_id')) {
            await queryRunner.createForeignKey('station_work_sessions', new typeorm_1.TableForeignKey({
                name: 'fk_station_work_sessions_station_id',
                columnNames: ['station_id'],
                referencedTableName: 'stations',
                referencedColumnNames: ['id'],
                onDelete: 'RESTRICT',
                onUpdate: 'CASCADE',
            }));
        }
        if (!table.foreignKeys.some((fk) => fk.name === 'fk_station_work_sessions_pump_id')) {
            await queryRunner.createForeignKey('station_work_sessions', new typeorm_1.TableForeignKey({
                name: 'fk_station_work_sessions_pump_id',
                columnNames: ['pump_id'],
                referencedTableName: 'pumps',
                referencedColumnNames: ['id'],
                onDelete: 'RESTRICT',
                onUpdate: 'CASCADE',
            }));
        }
        if (!table.foreignKeys.some((fk) => fk.name === 'fk_station_work_sessions_user_id')) {
            await queryRunner.createForeignKey('station_work_sessions', new typeorm_1.TableForeignKey({
                name: 'fk_station_work_sessions_user_id',
                columnNames: ['user_id'],
                referencedTableName: 'users',
                referencedColumnNames: ['id'],
                onDelete: 'RESTRICT',
                onUpdate: 'CASCADE',
            }));
        }
        if (!table.indices.some((idx) => idx.name === 'idx_station_work_sessions_station_id')) {
            await queryRunner.createIndex('station_work_sessions', new typeorm_1.TableIndex({
                name: 'idx_station_work_sessions_station_id',
                columnNames: ['station_id'],
            }));
        }
        if (!table.indices.some((idx) => idx.name === 'idx_station_work_sessions_pump_id')) {
            await queryRunner.createIndex('station_work_sessions', new typeorm_1.TableIndex({
                name: 'idx_station_work_sessions_pump_id',
                columnNames: ['pump_id'],
            }));
        }
        if (!table.indices.some((idx) => idx.name === 'idx_station_work_sessions_user_id')) {
            await queryRunner.createIndex('station_work_sessions', new typeorm_1.TableIndex({
                name: 'idx_station_work_sessions_user_id',
                columnNames: ['user_id'],
            }));
        }
        if (!table.indices.some((idx) => idx.name === 'idx_station_work_sessions_status')) {
            await queryRunner.createIndex('station_work_sessions', new typeorm_1.TableIndex({
                name: 'idx_station_work_sessions_status',
                columnNames: ['status'],
            }));
        }
        if (!table.indices.some((idx) => idx.name === 'idx_station_work_sessions_opened_at')) {
            await queryRunner.createIndex('station_work_sessions', new typeorm_1.TableIndex({
                name: 'idx_station_work_sessions_opened_at',
                columnNames: ['opened_at'],
            }));
        }
        await queryRunner.query(`
        CREATE UNIQUE INDEX IF NOT EXISTS "uq_station_work_sessions_open_by_user"
        ON "station_work_sessions" ("user_id")
        WHERE "status" = 'OPEN'
      `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP INDEX IF EXISTS "uq_station_work_sessions_open_by_user"`);
        const table = await queryRunner.getTable('station_work_sessions');
        if (!table) {
            return;
        }
        if (table.indices.some((idx) => idx.name === 'idx_station_work_sessions_opened_at')) {
            await queryRunner.dropIndex('station_work_sessions', 'idx_station_work_sessions_opened_at');
        }
        if (table.indices.some((idx) => idx.name === 'idx_station_work_sessions_status')) {
            await queryRunner.dropIndex('station_work_sessions', 'idx_station_work_sessions_status');
        }
        if (table.indices.some((idx) => idx.name === 'idx_station_work_sessions_user_id')) {
            await queryRunner.dropIndex('station_work_sessions', 'idx_station_work_sessions_user_id');
        }
        if (table.indices.some((idx) => idx.name === 'idx_station_work_sessions_pump_id')) {
            await queryRunner.dropIndex('station_work_sessions', 'idx_station_work_sessions_pump_id');
        }
        if (table.indices.some((idx) => idx.name === 'idx_station_work_sessions_station_id')) {
            await queryRunner.dropIndex('station_work_sessions', 'idx_station_work_sessions_station_id');
        }
        const refreshed = await queryRunner.getTable('station_work_sessions');
        if (!refreshed) {
            return;
        }
        if (refreshed.foreignKeys.some((fk) => fk.name === 'fk_station_work_sessions_user_id')) {
            await queryRunner.dropForeignKey('station_work_sessions', 'fk_station_work_sessions_user_id');
        }
        if (refreshed.foreignKeys.some((fk) => fk.name === 'fk_station_work_sessions_pump_id')) {
            await queryRunner.dropForeignKey('station_work_sessions', 'fk_station_work_sessions_pump_id');
        }
        if (refreshed.foreignKeys.some((fk) => fk.name === 'fk_station_work_sessions_station_id')) {
            await queryRunner.dropForeignKey('station_work_sessions', 'fk_station_work_sessions_station_id');
        }
        await queryRunner.dropTable('station_work_sessions');
    }
}
exports.AddStationWorkSessionsTable1776643200000 = AddStationWorkSessionsTable1776643200000;
//# sourceMappingURL=1776643200000-AddStationWorkSessionsTable.js.map