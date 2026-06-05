import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class AddMissingSoftDeleteColumns1776902400000 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
