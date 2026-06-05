"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddOpenPumpUniqueIndexToStationWorkSessions1776729600000 = void 0;
class AddOpenPumpUniqueIndexToStationWorkSessions1776729600000 {
    name = 'AddOpenPumpUniqueIndexToStationWorkSessions1776729600000';
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uq_station_work_sessions_open_pump"
      ON "station_work_sessions" ("pump_id")
      WHERE "status" = 'OPEN'
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP INDEX IF EXISTS "uq_station_work_sessions_open_pump"`);
    }
}
exports.AddOpenPumpUniqueIndexToStationWorkSessions1776729600000 = AddOpenPumpUniqueIndexToStationWorkSessions1776729600000;
//# sourceMappingURL=1776729600000-AddOpenPumpUniqueIndexToStationWorkSessions.js.map