import type { MigrationInterface, QueryRunner } from 'typeorm';
export declare class InitFoundationSchema1775781478000 implements MigrationInterface {
    name: string;
    private baseColumns;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
