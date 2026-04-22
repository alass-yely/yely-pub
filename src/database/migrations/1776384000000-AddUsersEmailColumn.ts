import { MigrationInterface, QueryRunner, TableColumn, TableIndex } from 'typeorm';

export class AddUsersEmailColumn1776384000000 implements MigrationInterface {
  name = 'AddUsersEmailColumn1776384000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('users');
    if (!table) {
      return;
    }

    if (!table.findColumnByName('email')) {
      await queryRunner.addColumn(
        'users',
        new TableColumn({
          name: 'email',
          type: 'varchar',
          length: '150',
          isNullable: true,
        }),
      );
    }

    await queryRunner.query(
      `
        UPDATE users
        SET email = LOWER(TRIM(email))
        WHERE email IS NOT NULL
      `,
    );

    const duplicateEmails = await queryRunner.query(
      `
        SELECT LOWER(TRIM(email)) AS normalized_email
        FROM users
        WHERE email IS NOT NULL
        GROUP BY LOWER(TRIM(email))
        HAVING COUNT(*) > 1
        LIMIT 5
      `,
    );

    if (duplicateEmails.length > 0) {
      throw new Error(
        'Cannot create uq_users_email: duplicate user emails found.',
      );
    }

    const refreshedTable = await queryRunner.getTable('users');
    if (!refreshedTable) {
      return;
    }

    if (!refreshedTable.indices.some((index) => index.name === 'uq_users_email')) {
      await queryRunner.createIndex(
        'users',
        new TableIndex({
          name: 'uq_users_email',
          columnNames: ['email'],
          isUnique: true,
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('users');
    if (!table) {
      return;
    }

    if (table.indices.some((index) => index.name === 'uq_users_email')) {
      await queryRunner.dropIndex('users', 'uq_users_email');
    }

    if (table.findColumnByName('email')) {
      await queryRunner.dropColumn('users', 'email');
    }
  }
}
