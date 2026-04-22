import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableIndex,
} from 'typeorm';

export class AddOrganizationRegistrationFields1776211200000 implements MigrationInterface {
  name = 'AddOrganizationRegistrationFields1776211200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('organizations');
    if (!table) {
      return;
    }

    if (!table.findColumnByName('email')) {
      await queryRunner.addColumn(
        'organizations',
        new TableColumn({
          name: 'email',
          type: 'varchar',
          length: '150',
          isNullable: true,
        }),
      );
    }

    if (!table.findColumnByName('vehicle_count')) {
      await queryRunner.addColumn(
        'organizations',
        new TableColumn({
          name: 'vehicle_count',
          type: 'integer',
          isNullable: true,
        }),
      );
    }

    const hasDuplicateRccm = await queryRunner.query(
      `
        SELECT rccm
        FROM organizations
        WHERE rccm IS NOT NULL
        GROUP BY rccm
        HAVING COUNT(*) > 1
        LIMIT 1
      `,
    );

    if (hasDuplicateRccm.length > 0) {
      throw new Error(
        'Cannot create uq_organizations_rccm: duplicate RCCM values found in organizations.',
      );
    }

    if (
      !table.indices.some((index) => index.name === 'uq_organizations_rccm')
    ) {
      await queryRunner.createIndex(
        'organizations',
        new TableIndex({
          name: 'uq_organizations_rccm',
          columnNames: ['rccm'],
          isUnique: true,
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('organizations');
    if (!table) {
      return;
    }

    if (table.indices.some((index) => index.name === 'uq_organizations_rccm')) {
      await queryRunner.dropIndex('organizations', 'uq_organizations_rccm');
    }

    if (table.findColumnByName('vehicle_count')) {
      await queryRunner.dropColumn('organizations', 'vehicle_count');
    }

    if (table.findColumnByName('email')) {
      await queryRunner.dropColumn('organizations', 'email');
    }
  }
}
