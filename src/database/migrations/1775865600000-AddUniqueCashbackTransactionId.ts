import { MigrationInterface, QueryRunner, TableIndex } from 'typeorm';

export class AddUniqueCashbackTransactionId1775865600000
  implements MigrationInterface
{
  name = 'AddUniqueCashbackTransactionId1775865600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('cashback_entries');
    if (!table) {
      return;
    }

    const hasLegacyIndex = table.indices.some(
      (index) => index.name === 'idx_cashback_entries_transaction_id',
    );

    if (hasLegacyIndex) {
      await queryRunner.dropIndex(
        'cashback_entries',
        'idx_cashback_entries_transaction_id',
      );
    }

    const hasUniqueIndex = table.indices.some(
      (index) => index.name === 'uq_cashback_entries_transaction_id',
    );

    if (!hasUniqueIndex) {
      await queryRunner.createIndex(
        'cashback_entries',
        new TableIndex({
          name: 'uq_cashback_entries_transaction_id',
          columnNames: ['transaction_id'],
          isUnique: true,
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('cashback_entries');
    if (!table) {
      return;
    }

    const hasUniqueIndex = table.indices.some(
      (index) => index.name === 'uq_cashback_entries_transaction_id',
    );

    if (hasUniqueIndex) {
      await queryRunner.dropIndex(
        'cashback_entries',
        'uq_cashback_entries_transaction_id',
      );
    }

    const hasLegacyIndex = table.indices.some(
      (index) => index.name === 'idx_cashback_entries_transaction_id',
    );

    if (!hasLegacyIndex) {
      await queryRunner.createIndex(
        'cashback_entries',
        new TableIndex({
          name: 'idx_cashback_entries_transaction_id',
          columnNames: ['transaction_id'],
        }),
      );
    }
  }
}
