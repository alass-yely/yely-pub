import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class AddOpenPumpUniqueIndexToStationWorkSessions1776729600000 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
