import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class AddStationWorkSessionsTable1776643200000
  implements MigrationInterface
{
  name = 'AddStationWorkSessionsTable1776643200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const existing = await queryRunner.getTable('station_work_sessions');

    if (!existing) {
      await queryRunner.createTable(
        new Table({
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
        }),
      );
    }

    const table = await queryRunner.getTable('station_work_sessions');
    if (!table) {
      return;
    }

    if (!table.foreignKeys.some((fk) => fk.name === 'fk_station_work_sessions_station_id')) {
      await queryRunner.createForeignKey(
        'station_work_sessions',
        new TableForeignKey({
          name: 'fk_station_work_sessions_station_id',
          columnNames: ['station_id'],
          referencedTableName: 'stations',
          referencedColumnNames: ['id'],
          onDelete: 'RESTRICT',
          onUpdate: 'CASCADE',
        }),
      );
    }

    if (!table.foreignKeys.some((fk) => fk.name === 'fk_station_work_sessions_pump_id')) {
      await queryRunner.createForeignKey(
        'station_work_sessions',
        new TableForeignKey({
          name: 'fk_station_work_sessions_pump_id',
          columnNames: ['pump_id'],
          referencedTableName: 'pumps',
          referencedColumnNames: ['id'],
          onDelete: 'RESTRICT',
          onUpdate: 'CASCADE',
        }),
      );
    }

    if (!table.foreignKeys.some((fk) => fk.name === 'fk_station_work_sessions_user_id')) {
      await queryRunner.createForeignKey(
        'station_work_sessions',
        new TableForeignKey({
          name: 'fk_station_work_sessions_user_id',
          columnNames: ['user_id'],
          referencedTableName: 'users',
          referencedColumnNames: ['id'],
          onDelete: 'RESTRICT',
          onUpdate: 'CASCADE',
        }),
      );
    }

    if (!table.indices.some((idx) => idx.name === 'idx_station_work_sessions_station_id')) {
      await queryRunner.createIndex(
        'station_work_sessions',
        new TableIndex({
          name: 'idx_station_work_sessions_station_id',
          columnNames: ['station_id'],
        }),
      );
    }

    if (!table.indices.some((idx) => idx.name === 'idx_station_work_sessions_pump_id')) {
      await queryRunner.createIndex(
        'station_work_sessions',
        new TableIndex({
          name: 'idx_station_work_sessions_pump_id',
          columnNames: ['pump_id'],
        }),
      );
    }

    if (!table.indices.some((idx) => idx.name === 'idx_station_work_sessions_user_id')) {
      await queryRunner.createIndex(
        'station_work_sessions',
        new TableIndex({
          name: 'idx_station_work_sessions_user_id',
          columnNames: ['user_id'],
        }),
      );
    }

    if (!table.indices.some((idx) => idx.name === 'idx_station_work_sessions_status')) {
      await queryRunner.createIndex(
        'station_work_sessions',
        new TableIndex({
          name: 'idx_station_work_sessions_status',
          columnNames: ['status'],
        }),
      );
    }

    if (!table.indices.some((idx) => idx.name === 'idx_station_work_sessions_opened_at')) {
      await queryRunner.createIndex(
        'station_work_sessions',
        new TableIndex({
          name: 'idx_station_work_sessions_opened_at',
          columnNames: ['opened_at'],
        }),
      );
    }

    await queryRunner.query(
      `
        CREATE UNIQUE INDEX IF NOT EXISTS "uq_station_work_sessions_open_by_user"
        ON "station_work_sessions" ("user_id")
        WHERE "status" = 'OPEN'
      `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "uq_station_work_sessions_open_by_user"`,
    );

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
