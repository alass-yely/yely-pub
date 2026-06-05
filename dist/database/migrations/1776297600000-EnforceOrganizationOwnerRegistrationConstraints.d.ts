import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class EnforceOrganizationOwnerRegistrationConstraints1776297600000 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
