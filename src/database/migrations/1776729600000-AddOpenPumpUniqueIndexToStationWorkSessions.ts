import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOpenPumpUniqueIndexToStationWorkSessions1776729600000
  implements MigrationInterface
{
  name = 'AddOpenPumpUniqueIndexToStationWorkSessions1776729600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uq_station_work_sessions_open_pump"
      ON "station_work_sessions" ("pump_id")
      WHERE "status" = 'OPEN'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "uq_station_work_sessions_open_pump"`,
    );
  }
}
