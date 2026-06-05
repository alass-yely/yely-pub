import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class BackfillCashbackEntriesFromConfirmedTransactions1776988800000 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(_queryRunner: QueryRunner): Promise<void>;
}
