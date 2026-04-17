import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class AddOrganizationLeadsTable1776124800000
  implements MigrationInterface
{
  name = 'AddOrganizationLeadsTable1776124800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasTable = await queryRunner.hasTable('organization_leads');
    if (hasTable) {
      return;
    }

    await queryRunner.createTable(
      new Table({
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
      }),
    );

    await queryRunner.createIndex(
      'organization_leads',
      new TableIndex({
        name: 'idx_organization_leads_status',
        columnNames: ['status'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const hasTable = await queryRunner.hasTable('organization_leads');
    if (!hasTable) {
      return;
    }

    await queryRunner.dropTable('organization_leads', true);
  }
}

