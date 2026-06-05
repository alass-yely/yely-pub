import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class LinkTransactionsToWorkSessions1776816000000
  implements MigrationInterface
{
  name = 'LinkTransactionsToWorkSessions1776816000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('transactions');
    if (!table) {
      return;
    }

    if (!table.findColumnByName('pump_id')) {
      await queryRunner.addColumn(
        'transactions',
        new TableColumn({
          name: 'pump_id',
          type: 'uuid',
          isNullable: true,
        }),
      );
    }

    if (!table.findColumnByName('work_session_id')) {
      await queryRunner.addColumn(
        'transactions',
        new TableColumn({
          name: 'work_session_id',
          type: 'uuid',
          isNullable: true,
        }),
      );
    }

    const refreshed = await queryRunner.getTable('transactions');
    if (!refreshed) {
      return;
    }

    const hasCashierIndex = refreshed.indices.some(
      (index) => index.name === 'idx_transactions_cashier_id',
    );
    if (!hasCashierIndex) {
      await queryRunner.createIndex(
        'transactions',
        new TableIndex({
          name: 'idx_transactions_cashier_id',
          columnNames: ['cashier_id'],
        }),
      );
    }

    const hasPumpIndex = refreshed.indices.some(
      (index) => index.name === 'idx_transactions_pump_id',
    );
    if (!hasPumpIndex) {
      await queryRunner.createIndex(
        'transactions',
        new TableIndex({
          name: 'idx_transactions_pump_id',
          columnNames: ['pump_id'],
        }),
      );
    }

    const hasWorkSessionIndex = refreshed.indices.some(
      (index) => index.name === 'idx_transactions_work_session_id',
    );
    if (!hasWorkSessionIndex) {
      await queryRunner.createIndex(
        'transactions',
        new TableIndex({
          name: 'idx_transactions_work_session_id',
          columnNames: ['work_session_id'],
        }),
      );
    }

    const hasPumpForeignKey = refreshed.foreignKeys.some(
      (foreignKey) => foreignKey.name === 'fk_transactions_pump_id',
    );
    if (!hasPumpForeignKey) {
      await queryRunner.createForeignKey(
        'transactions',
        new TableForeignKey({
          name: 'fk_transactions_pump_id',
          columnNames: ['pump_id'],
          referencedTableName: 'pumps',
          referencedColumnNames: ['id'],
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        }),
      );
    }

    const hasWorkSessionForeignKey = refreshed.foreignKeys.some(
      (foreignKey) => foreignKey.name === 'fk_transactions_work_session_id',
    );
    if (!hasWorkSessionForeignKey) {
      await queryRunner.createForeignKey(
        'transactions',
        new TableForeignKey({
          name: 'fk_transactions_work_session_id',
          columnNames: ['work_session_id'],
          referencedTableName: 'station_work_sessions',
          referencedColumnNames: ['id'],
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('transactions');
    if (!table) {
      return;
    }

    if (
      table.foreignKeys.some(
        (foreignKey) => foreignKey.name === 'fk_transactions_work_session_id',
      )
    ) {
      await queryRunner.dropForeignKey(
        'transactions',
        'fk_transactions_work_session_id',
      );
    }

    if (
      table.foreignKeys.some(
        (foreignKey) => foreignKey.name === 'fk_transactions_pump_id',
      )
    ) {
      await queryRunner.dropForeignKey('transactions', 'fk_transactions_pump_id');
    }

    if (
      table.indices.some(
        (index) => index.name === 'idx_transactions_work_session_id',
      )
    ) {
      await queryRunner.dropIndex(
        'transactions',
        'idx_transactions_work_session_id',
      );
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
