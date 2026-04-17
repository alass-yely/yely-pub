import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class HardenCriticalConstraintsAndIndexes1776038400000 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
    private ensureUsersQrCodeTokenUnique;
    private ensureStationAssignmentsUnique;
    private ensureOrganizationAssignmentsUnique;
    private ensureDriverOrganizationMembershipsUnique;
    private ensureCashbackTransactionUnique;
    private ensureTransactionsConfirmedAtIndex;
    private ensureAuditLogsCreatedAtIndex;
    private dropIndexIfExists;
    private assertNoDuplicates;
}
