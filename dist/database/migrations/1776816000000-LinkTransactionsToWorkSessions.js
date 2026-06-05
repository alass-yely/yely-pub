"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LinkTransactionsToWorkSessions1776816000000 = void 0;
const typeorm_1 = require("typeorm");
class LinkTransactionsToWorkSessions1776816000000 {
    name = 'LinkTransactionsToWorkSessions1776816000000';
    async up(queryRunner) {
        const table = await queryRunner.getTable('transactions');
        if (!table) {
            return;
        }
        if (!table.findColumnByName('pump_id')) {
            await queryRunner.addColumn('transactions', new typeorm_1.TableColumn({
                name: 'pump_id',
                type: 'uuid',
                isNullable: true,
            }));
        }
        if (!table.findColumnByName('work_session_id')) {
            await queryRunner.addColumn('transactions', new typeorm_1.TableColumn({
                name: 'work_session_id',
                type: 'uuid',
                isNullable: true,
            }));
        }
        const refreshed = await queryRunner.getTable('transactions');
        if (!refreshed) {
            return;
        }
        const hasCashierIndex = refreshed.indices.some((index) => index.name === 'idx_transactions_cashier_id');
        if (!hasCashierIndex) {
            await queryRunner.createIndex('transactions', new typeorm_1.TableIndex({
                name: 'idx_transactions_cashier_id',
                columnNames: ['cashier_id'],
            }));
        }
        const hasPumpIndex = refreshed.indices.some((index) => index.name === 'idx_transactions_pump_id');
        if (!hasPumpIndex) {
            await queryRunner.createIndex('transactions', new typeorm_1.TableIndex({
                name: 'idx_transactions_pump_id',
                columnNames: ['pump_id'],
            }));
        }
        const hasWorkSessionIndex = refreshed.indices.some((index) => index.name === 'idx_transactions_work_session_id');
        if (!hasWorkSessionIndex) {
            await queryRunner.createIndex('transactions', new typeorm_1.TableIndex({
                name: 'idx_transactions_work_session_id',
                columnNames: ['work_session_id'],
            }));
        }
        const hasPumpForeignKey = refreshed.foreignKeys.some((foreignKey) => foreignKey.name === 'fk_transactions_pump_id');
        if (!hasPumpForeignKey) {
            await queryRunner.createForeignKey('transactions', new typeorm_1.TableForeignKey({
                name: 'fk_transactions_pump_id',
                columnNames: ['pump_id'],
                referencedTableName: 'pumps',
                referencedColumnNames: ['id'],
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL',
            }));
        }
        const hasWorkSessionForeignKey = refreshed.foreignKeys.some((foreignKey) => foreignKey.name === 'fk_transactions_work_session_id');
        if (!hasWorkSessionForeignKey) {
            await queryRunner.createForeignKey('transactions', new typeorm_1.TableForeignKey({
                name: 'fk_transactions_work_session_id',
                columnNames: ['work_session_id'],
                referencedTableName: 'station_work_sessions',
                referencedColumnNames: ['id'],
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL',
            }));
        }
    }
    async down(queryRunner) {
        const table = await queryRunner.getTable('transactions');
        if (!table) {
            return;
        }
        if (table.foreignKeys.some((foreignKey) => foreignKey.name === 'fk_transactions_work_session_id')) {
            await queryRunner.dropForeignKey('transactions', 'fk_transactions_work_session_id');
        }
        if (table.foreignKeys.some((foreignKey) => foreignKey.name === 'fk_transactions_pump_id')) {
            await queryRunner.dropForeignKey('transactions', 'fk_transactions_pump_id');
        }
        if (table.indices.some((index) => index.name === 'idx_transactions_work_session_id')) {
            await queryRunner.dropIndex('transactions', 'idx_transactions_work_session_id');
        }
        if (table.indices.some((index) => index.name === 'idx_transactions_pump_id')) {
            await queryRunner.dropIndex('transactions', 'idx_transactions_pump_id');
        }
        const refreshed = await queryRunner.getTable('transactions');
        if (!refreshed) {
            return;
        }
        if (refreshed.findColumnByName('work_session_id')) {
            await queryRunner.dropColumn('transactions', 'work_session_id');
        }
        if (refreshed.findColumnByName('pump_id')) {
            await queryRunner.dropColumn('transactions', 'pump_id');
        }
    }
}
exports.LinkTransactionsToWorkSessions1776816000000 = LinkTransactionsToWorkSessions1776816000000;
//# sourceMappingURL=1776816000000-LinkTransactionsToWorkSessions.js.map