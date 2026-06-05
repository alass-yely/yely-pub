import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddMissingSoftDeleteColumns1776902400000
  implements MigrationInterface
{
  name = 'AddMissingSoftDeleteColumns1776902400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const pumpsTable = await queryRunner.getTable('pumps');
    if (pumpsTable && !pumpsTable.findColumnByName('deletedAt')) {
      await queryRunner.addColumn(
        'pumps',
        new TableColumn({
          name: 'deletedAt',
          type: 'timestamptz',
          isNullable: true,
        }),
      );
    }

    const workSessionsTable = await queryRunner.getTable('station_work_sessions');
    if (
      workSessionsTable &&
      !workSessionsTable.findColumnByName('deletedAt')
    ) {
      await queryRunner.addColumn(
        'station_work_sessions',
        new TableColumn({
          name: 'deletedAt',
          type: 'timestamptz',
          isNullable: true,
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const workSessionsTable = await queryRunner.getTable('station_work_sessions');
    if (workSessionsTable?.findColumnByName('deletedAt')) {
      await queryRunner.dropColumn('station_work_sessions', 'deletedAt');
    }

    const pumpsTable = await queryRunner.getTable('pumps');
    if (pumpsTable?.findColumnByName('deletedAt')) {
      await queryRunner.dropColumn('pumps', 'deletedAt');
    }
  }
}
