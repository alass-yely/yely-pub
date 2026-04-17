import { MigrationInterface, QueryRunner, TableIndex } from 'typeorm';

export class HardenCriticalConstraintsAndIndexes1776038400000
  implements MigrationInterface
{
  name = 'HardenCriticalConstraintsAndIndexes1776038400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await this.ensureUsersQrCodeTokenUnique(queryRunner);
    await this.ensureStationAssignmentsUnique(queryRunner);
    await this.ensureOrganizationAssignmentsUnique(queryRunner);
    await this.ensureDriverOrganizationMembershipsUnique(queryRunner);
    await this.ensureCashbackTransactionUnique(queryRunner);
    await this.ensureTransactionsConfirmedAtIndex(queryRunner);
    await this.ensureAuditLogsCreatedAtIndex(queryRunner);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await this.dropIndexIfExists(
      queryRunner,
      'audit_logs',
      'idx_audit_logs_created_at',
    );
    await this.dropIndexIfExists(
      queryRunner,
      'transactions',
      'idx_transactions_confirmed_at',
    );
    await this.dropIndexIfExists(
      queryRunner,
      'driver_organization_memberships',
      'uq_driver_organization_memberships_driver_organization',
    );
    await this.dropIndexIfExists(
      queryRunner,
      'organization_staff_assignments',
      'uq_organization_staff_assignments_user_organization',
    );
    await this.dropIndexIfExists(
      queryRunner,
      'station_staff_assignments',
      'uq_station_staff_assignments_user_station',
    );
    await this.dropIndexIfExists(
      queryRunner,
      'users',
      'uq_users_qr_code_token',
    );
  }

  private async ensureUsersQrCodeTokenUnique(
    queryRunner: QueryRunner,
  ): Promise<void> {
    const table = await queryRunner.getTable('users');
    if (!table) {
      return;
    }

    const indexName = 'uq_users_qr_code_token';
    if (table.indices.some((index) => index.name === indexName)) {
      return;
    }

    await this.assertNoDuplicates(
      queryRunner,
      `
        SELECT qr_code_token, COUNT(*)::int AS duplicate_count
        FROM users
        WHERE qr_code_token IS NOT NULL
        GROUP BY qr_code_token
        HAVING COUNT(*) > 1
        LIMIT 5
      `,
      `Cannot create ${indexName}: duplicate qr_code_token values found in users.`,
    );

    await queryRunner.createIndex(
      'users',
      new TableIndex({
        name: indexName,
        columnNames: ['qr_code_token'],
        isUnique: true,
      }),
    );
  }

  private async ensureStationAssignmentsUnique(
    queryRunner: QueryRunner,
  ): Promise<void> {
    const table = await queryRunner.getTable('station_staff_assignments');
    if (!table) {
      return;
    }

    const indexName = 'uq_station_staff_assignments_user_station';
    if (table.indices.some((index) => index.name === indexName)) {
      return;
    }

    await this.assertNoDuplicates(
      queryRunner,
      `
        SELECT user_id, station_id, COUNT(*)::int AS duplicate_count
        FROM station_staff_assignments
        GROUP BY user_id, station_id
        HAVING COUNT(*) > 1
        LIMIT 5
      `,
      `Cannot create ${indexName}: duplicate (user_id, station_id) pairs found.`,
    );

    await queryRunner.createIndex(
      'station_staff_assignments',
      new TableIndex({
        name: indexName,
        columnNames: ['user_id', 'station_id'],
        isUnique: true,
      }),
    );
  }

  private async ensureOrganizationAssignmentsUnique(
    queryRunner: QueryRunner,
  ): Promise<void> {
    const table = await queryRunner.getTable('organization_staff_assignments');
    if (!table) {
      return;
    }

    const indexName = 'uq_organization_staff_assignments_user_organization';
    if (table.indices.some((index) => index.name === indexName)) {
      return;
    }

    await this.assertNoDuplicates(
      queryRunner,
      `
        SELECT user_id, organization_id, COUNT(*)::int AS duplicate_count
        FROM organization_staff_assignments
        GROUP BY user_id, organization_id
        HAVING COUNT(*) > 1
        LIMIT 5
      `,
      `Cannot create ${indexName}: duplicate (user_id, organization_id) pairs found.`,
    );

    await queryRunner.createIndex(
      'organization_staff_assignments',
      new TableIndex({
        name: indexName,
        columnNames: ['user_id', 'organization_id'],
        isUnique: true,
      }),
    );
  }

  private async ensureDriverOrganizationMembershipsUnique(
    queryRunner: QueryRunner,
  ): Promise<void> {
    const table = await queryRunner.getTable('driver_organization_memberships');
    if (!table) {
      return;
    }

    const indexName = 'uq_driver_organization_memberships_driver_organization';
    if (table.indices.some((index) => index.name === indexName)) {
      return;
    }

    await this.assertNoDuplicates(
      queryRunner,
      `
        SELECT driver_id, organization_id, COUNT(*)::int AS duplicate_count
        FROM driver_organization_memberships
        GROUP BY driver_id, organization_id
        HAVING COUNT(*) > 1
        LIMIT 5
      `,
      `Cannot create ${indexName}: duplicate (driver_id, organization_id) pairs found.`,
    );

    await queryRunner.createIndex(
      'driver_organization_memberships',
      new TableIndex({
        name: indexName,
        columnNames: ['driver_id', 'organization_id'],
        isUnique: true,
      }),
    );
  }

  private async ensureCashbackTransactionUnique(
    queryRunner: QueryRunner,
  ): Promise<void> {
    const table = await queryRunner.getTable('cashback_entries');
    if (!table) {
      return;
    }

    const uniqueName = 'uq_cashback_entries_transaction_id';
    if (table.indices.some((index) => index.name === uniqueName)) {
      return;
    }

    await this.assertNoDuplicates(
      queryRunner,
      `
        SELECT transaction_id, COUNT(*)::int AS duplicate_count
        FROM cashback_entries
        GROUP BY transaction_id
        HAVING COUNT(*) > 1
        LIMIT 5
      `,
      `Cannot create ${uniqueName}: duplicate transaction_id values found in cashback_entries.`,
    );

    if (
      table.indices.some(
        (index) => index.name === 'idx_cashback_entries_transaction_id',
      )
    ) {
      await queryRunner.dropIndex(
        'cashback_entries',
        'idx_cashback_entries_transaction_id',
      );
    }

    await queryRunner.createIndex(
      'cashback_entries',
      new TableIndex({
        name: uniqueName,
        columnNames: ['transaction_id'],
        isUnique: true,
      }),
    );
  }

  private async ensureTransactionsConfirmedAtIndex(
    queryRunner: QueryRunner,
  ): Promise<void> {
    const table = await queryRunner.getTable('transactions');
    if (!table) {
      return;
    }

    const indexName = 'idx_transactions_confirmed_at';
    if (table.indices.some((index) => index.name === indexName)) {
      return;
    }

    await queryRunner.createIndex(
      'transactions',
      new TableIndex({
        name: indexName,
        columnNames: ['confirmed_at'],
      }),
    );
  }

  private async ensureAuditLogsCreatedAtIndex(
    queryRunner: QueryRunner,
  ): Promise<void> {
    const table = await queryRunner.getTable('audit_logs');
    if (!table) {
      return;
    }

    const indexName = 'idx_audit_logs_created_at';
    if (table.indices.some((index) => index.name === indexName)) {
      return;
    }

    await queryRunner.createIndex(
      'audit_logs',
      new TableIndex({
        name: indexName,
        columnNames: ['createdAt'],
      }),
    );
  }

  private async dropIndexIfExists(
    queryRunner: QueryRunner,
    tableName: string,
    indexName: string,
  ): Promise<void> {
    const table = await queryRunner.getTable(tableName);
    if (!table) {
      return;
    }

    if (table.indices.some((index) => index.name === indexName)) {
      await queryRunner.dropIndex(tableName, indexName);
    }
  }

  private async assertNoDuplicates(
    queryRunner: QueryRunner,
    query: string,
    errorMessage: string,
  ): Promise<void> {
    const duplicates = await queryRunner.query(query);

    if (Array.isArray(duplicates) && duplicates.length > 0) {
      throw new Error(`${errorMessage} Sample: ${JSON.stringify(duplicates)}`);
    }
  }
}
