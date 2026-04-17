"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddUniqueCashbackTransactionId1775865600000 = void 0;
const typeorm_1 = require("typeorm");
class AddUniqueCashbackTransactionId1775865600000 {
    name = 'AddUniqueCashbackTransactionId1775865600000';
    async up(queryRunner) {
        const table = await queryRunner.getTable('cashback_entries');
        if (!table) {
            return;
        }
        const hasLegacyIndex = table.indices.some((index) => index.name === 'idx_cashback_entries_transaction_id');
        if (hasLegacyIndex) {
            await queryRunner.dropIndex('cashback_entries', 'idx_cashback_entries_transaction_id');
        }
        const hasUniqueIndex = table.indices.some((index) => index.name === 'uq_cashback_entries_transaction_id');
        if (!hasUniqueIndex) {
            await queryRunner.createIndex('cashback_entries', new typeorm_1.TableIndex({
                name: 'uq_cashback_entries_transaction_id',
                columnNames: ['transaction_id'],
                isUnique: true,
            }));
        }
    }
    async down(queryRunner) {
        const table = await queryRunner.getTable('cashback_entries');
        if (!table) {
            return;
        }
        const hasUniqueIndex = table.indices.some((index) => index.name === 'uq_cashback_entries_transaction_id');
        if (hasUniqueIndex) {
            await queryRunner.dropIndex('cashback_entries', 'uq_cashback_entries_transaction_id');
        }
        const hasLegacyIndex = table.indices.some((index) => index.name === 'idx_cashback_entries_transaction_id');
        if (!hasLegacyIndex) {
            await queryRunner.createIndex('cashback_entries', new typeorm_1.TableIndex({
                name: 'idx_cashback_entries_transaction_id',
                columnNames: ['transaction_id'],
            }));
        }
    }
}
exports.AddUniqueCashbackTransactionId1775865600000 = AddUniqueCashbackTransactionId1775865600000;
//# sourceMappingURL=1775865600000-AddUniqueCashbackTransactionId.js.map