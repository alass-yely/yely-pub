"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InitFoundationSchema1775781478000 = void 0;
const typeorm_1 = require("typeorm");
class InitFoundationSchema1775781478000 {
    name = 'InitFoundationSchema1775781478000';
    baseColumns() {
        return [
            {
                name: 'id',
                type: 'uuid',
                isPrimary: true,
                default: 'gen_random_uuid()',
            },
            {
                name: 'createdAt',
                type: 'timestamptz',
                default: 'now()',
            },
            {
                name: 'updatedAt',
                type: 'timestamptz',
                default: 'now()',
            },
            {
                name: 'deletedAt',
                type: 'timestamptz',
                isNullable: true,
            },
        ];
    }
    async up(queryRunner) {
        await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto"');
        await queryRunner.query(`CREATE TYPE "user_role_enum" AS ENUM ('DRIVER', 'CASHIER', 'STATION_MANAGER', 'STATION_OWNER', 'ORG_MANAGER', 'ORG_OWNER', 'YELY_ADMIN')`);
        await queryRunner.query(`CREATE TYPE "account_status_enum" AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED', 'REJECTED')`);
        await queryRunner.query(`CREATE TYPE "kyc_status_enum" AS ENUM ('NOT_SUBMITTED', 'PENDING', 'APPROVED', 'REJECTED')`);
        await queryRunner.query(`CREATE TYPE "network_link_type_enum" AS ENUM ('REFERRAL', 'AFFILIATION')`);
        await queryRunner.query(`CREATE TYPE "network_link_status_enum" AS ENUM ('PENDING', 'ACTIVE', 'REJECTED')`);
        await queryRunner.query(`CREATE TYPE "fuel_type_enum" AS ENUM ('GASOLINE', 'DIESEL')`);
        await queryRunner.query(`CREATE TYPE "transaction_status_enum" AS ENUM ('DRAFT', 'CONFIRMED', 'FLAGGED', 'CANCELLED')`);
        await queryRunner.query(`CREATE TYPE "cashback_source_enum" AS ENUM ('TRANSACTION', 'ADJUSTMENT')`);
        await queryRunner.query(`CREATE TYPE "audit_action_enum" AS ENUM ('USER_CREATED', 'USER_ACTIVATED', 'USER_SUSPENDED', 'ORGANIZATION_CREATED', 'STATION_BRAND_CREATED', 'STATION_CREATED', 'STAFF_CREATED', 'TRANSACTION_CREATED', 'TRANSACTION_CONFIRMED', 'TRANSACTION_CANCELLED', 'KYC_APPROVED', 'KYC_REJECTED', 'LOGIN_SUCCESS', 'LOGIN_FAILED')`);
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'users',
            columns: [
                ...this.baseColumns(),
                { name: 'phone', type: 'varchar', length: '20' },
                { name: 'pin_hash', type: 'varchar' },
                { name: 'first_name', type: 'varchar', length: '100' },
                { name: 'last_name', type: 'varchar', length: '100' },
                {
                    name: 'role',
                    type: 'enum',
                    enumName: 'user_role_enum',
                    enum: [
                        'DRIVER',
                        'CASHIER',
                        'STATION_MANAGER',
                        'STATION_OWNER',
                        'ORG_MANAGER',
                        'ORG_OWNER',
                        'YELY_ADMIN',
                    ],
                },
                {
                    name: 'status',
                    type: 'enum',
                    enumName: 'account_status_enum',
                    enum: ['PENDING', 'ACTIVE', 'SUSPENDED', 'REJECTED'],
                    default: `'PENDING'`,
                },
                { name: 'is_phone_verified', type: 'boolean', default: false },
                { name: 'qr_code_token', type: 'varchar', isNullable: true },
                {
                    name: 'referral_code',
                    type: 'varchar',
                    length: '50',
                    isNullable: true,
                },
                { name: 'last_login_at', type: 'timestamptz', isNullable: true },
                { name: 'activated_by_id', type: 'uuid', isNullable: true },
                { name: 'activated_at', type: 'timestamptz', isNullable: true },
                { name: 'suspended_at', type: 'timestamptz', isNullable: true },
                { name: 'is_test_account', type: 'boolean', default: false },
            ],
        }));
        await queryRunner.createIndex('users', new typeorm_1.TableIndex({
            name: 'uq_users_phone',
            isUnique: true,
            columnNames: ['phone'],
        }));
        await queryRunner.createIndex('users', new typeorm_1.TableIndex({
            name: 'uq_users_referral_code',
            isUnique: true,
            columnNames: ['referral_code'],
        }));
        await queryRunner.createIndex('users', new typeorm_1.TableIndex({ name: 'idx_users_role', columnNames: ['role'] }));
        await queryRunner.createIndex('users', new typeorm_1.TableIndex({ name: 'idx_users_status', columnNames: ['status'] }));
        await queryRunner.createIndex('users', new typeorm_1.TableIndex({
            name: 'idx_users_activated_by_id',
            columnNames: ['activated_by_id'],
        }));
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'organizations',
            columns: [
                ...this.baseColumns(),
                { name: 'name', type: 'varchar', length: '150' },
                { name: 'affiliation_code', type: 'varchar', length: '50' },
                { name: 'rccm', type: 'varchar', length: '80', isNullable: true },
                {
                    name: 'legal_representative_name',
                    type: 'varchar',
                    length: '150',
                    isNullable: true,
                },
                {
                    name: 'status',
                    type: 'enum',
                    enumName: 'account_status_enum',
                    enum: ['PENDING', 'ACTIVE', 'SUSPENDED', 'REJECTED'],
                    default: `'PENDING'`,
                },
                {
                    name: 'kyc_status',
                    type: 'enum',
                    enumName: 'kyc_status_enum',
                    enum: ['NOT_SUBMITTED', 'PENDING', 'APPROVED', 'REJECTED'],
                    default: `'NOT_SUBMITTED'`,
                },
                { name: 'owner_id', type: 'uuid' },
            ],
        }));
        await queryRunner.createIndex('organizations', new typeorm_1.TableIndex({
            name: 'uq_organizations_affiliation_code',
            isUnique: true,
            columnNames: ['affiliation_code'],
        }));
        await queryRunner.createIndex('organizations', new typeorm_1.TableIndex({
            name: 'idx_organizations_status',
            columnNames: ['status'],
        }));
        await queryRunner.createIndex('organizations', new typeorm_1.TableIndex({
            name: 'idx_organizations_kyc_status',
            columnNames: ['kyc_status'],
        }));
        await queryRunner.createIndex('organizations', new typeorm_1.TableIndex({
            name: 'idx_organizations_owner_id',
            columnNames: ['owner_id'],
        }));
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'station_brands',
            columns: [
                ...this.baseColumns(),
                { name: 'name', type: 'varchar', length: '100' },
                { name: 'code', type: 'varchar', length: '40' },
                {
                    name: 'cashback_rate_per_liter',
                    type: 'decimal',
                    precision: 12,
                    scale: 4,
                },
                { name: 'is_active', type: 'boolean', default: true },
            ],
        }));
        await queryRunner.createIndex('station_brands', new typeorm_1.TableIndex({
            name: 'uq_station_brands_name',
            isUnique: true,
            columnNames: ['name'],
        }));
        await queryRunner.createIndex('station_brands', new typeorm_1.TableIndex({
            name: 'uq_station_brands_code',
            isUnique: true,
            columnNames: ['code'],
        }));
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'stations',
            columns: [
                ...this.baseColumns(),
                { name: 'name', type: 'varchar', length: '150' },
                { name: 'station_code', type: 'varchar', length: '50' },
                { name: 'rccm', type: 'varchar', length: '80', isNullable: true },
                {
                    name: 'manager_name',
                    type: 'varchar',
                    length: '150',
                    isNullable: true,
                },
                { name: 'address', type: 'varchar', isNullable: true },
                {
                    name: 'status',
                    type: 'enum',
                    enumName: 'account_status_enum',
                    enum: ['PENDING', 'ACTIVE', 'SUSPENDED', 'REJECTED'],
                    default: `'PENDING'`,
                },
                {
                    name: 'kyc_status',
                    type: 'enum',
                    enumName: 'kyc_status_enum',
                    enum: ['NOT_SUBMITTED', 'PENDING', 'APPROVED', 'REJECTED'],
                    default: `'NOT_SUBMITTED'`,
                },
                { name: 'brand_id', type: 'uuid' },
                { name: 'owner_id', type: 'uuid' },
            ],
        }));
        await queryRunner.createIndex('stations', new typeorm_1.TableIndex({
            name: 'uq_stations_station_code',
            isUnique: true,
            columnNames: ['station_code'],
        }));
        await queryRunner.createIndex('stations', new typeorm_1.TableIndex({ name: 'idx_stations_status', columnNames: ['status'] }));
        await queryRunner.createIndex('stations', new typeorm_1.TableIndex({
            name: 'idx_stations_kyc_status',
            columnNames: ['kyc_status'],
        }));
        await queryRunner.createIndex('stations', new typeorm_1.TableIndex({
            name: 'idx_stations_brand_id',
            columnNames: ['brand_id'],
        }));
        await queryRunner.createIndex('stations', new typeorm_1.TableIndex({
            name: 'idx_stations_owner_id',
            columnNames: ['owner_id'],
        }));
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'station_staff_assignments',
            columns: [
                ...this.baseColumns(),
                { name: 'user_id', type: 'uuid' },
                { name: 'station_id', type: 'uuid' },
                { name: 'is_active', type: 'boolean', default: true },
            ],
        }));
        await queryRunner.createIndex('station_staff_assignments', new typeorm_1.TableIndex({
            name: 'idx_station_staff_assignments_user_id',
            columnNames: ['user_id'],
        }));
        await queryRunner.createIndex('station_staff_assignments', new typeorm_1.TableIndex({
            name: 'idx_station_staff_assignments_station_id',
            columnNames: ['station_id'],
        }));
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'organization_staff_assignments',
            columns: [
                ...this.baseColumns(),
                { name: 'user_id', type: 'uuid' },
                { name: 'organization_id', type: 'uuid' },
                { name: 'is_active', type: 'boolean', default: true },
            ],
        }));
        await queryRunner.createIndex('organization_staff_assignments', new typeorm_1.TableIndex({
            name: 'idx_organization_staff_assignments_user_id',
            columnNames: ['user_id'],
        }));
        await queryRunner.createIndex('organization_staff_assignments', new typeorm_1.TableIndex({
            name: 'idx_organization_staff_assignments_organization_id',
            columnNames: ['organization_id'],
        }));
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'driver_organization_memberships',
            columns: [
                ...this.baseColumns(),
                { name: 'driver_id', type: 'uuid' },
                { name: 'organization_id', type: 'uuid' },
                { name: 'is_active', type: 'boolean', default: true },
                { name: 'approved_at', type: 'timestamptz', isNullable: true },
                { name: 'approved_by_id', type: 'uuid', isNullable: true },
            ],
        }));
        await queryRunner.createIndex('driver_organization_memberships', new typeorm_1.TableIndex({
            name: 'idx_driver_organization_memberships_driver_id',
            columnNames: ['driver_id'],
        }));
        await queryRunner.createIndex('driver_organization_memberships', new typeorm_1.TableIndex({
            name: 'idx_driver_organization_memberships_organization_id',
            columnNames: ['organization_id'],
        }));
        await queryRunner.createIndex('driver_organization_memberships', new typeorm_1.TableIndex({
            name: 'idx_driver_organization_memberships_approved_by_id',
            columnNames: ['approved_by_id'],
        }));
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'network_links',
            columns: [
                ...this.baseColumns(),
                {
                    name: 'type',
                    type: 'enum',
                    enumName: 'network_link_type_enum',
                    enum: ['REFERRAL', 'AFFILIATION'],
                },
                {
                    name: 'status',
                    type: 'enum',
                    enumName: 'network_link_status_enum',
                    enum: ['PENDING', 'ACTIVE', 'REJECTED'],
                    default: `'PENDING'`,
                },
                { name: 'source_user_id', type: 'uuid', isNullable: true },
                { name: 'source_organization_id', type: 'uuid', isNullable: true },
                { name: 'target_driver_id', type: 'uuid' },
                { name: 'code_used', type: 'varchar', length: '50' },
            ],
        }));
        await queryRunner.createIndex('network_links', new typeorm_1.TableIndex({ name: 'idx_network_links_type', columnNames: ['type'] }));
        await queryRunner.createIndex('network_links', new typeorm_1.TableIndex({
            name: 'idx_network_links_status',
            columnNames: ['status'],
        }));
        await queryRunner.createIndex('network_links', new typeorm_1.TableIndex({
            name: 'idx_network_links_source_user_id',
            columnNames: ['source_user_id'],
        }));
        await queryRunner.createIndex('network_links', new typeorm_1.TableIndex({
            name: 'idx_network_links_source_organization_id',
            columnNames: ['source_organization_id'],
        }));
        await queryRunner.createIndex('network_links', new typeorm_1.TableIndex({
            name: 'idx_network_links_target_driver_id',
            columnNames: ['target_driver_id'],
        }));
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'transactions',
            columns: [
                ...this.baseColumns(),
                { name: 'reference', type: 'varchar', length: '80' },
                { name: 'driver_id', type: 'uuid' },
                { name: 'cashier_id', type: 'uuid' },
                { name: 'station_id', type: 'uuid' },
                { name: 'organization_id', type: 'uuid', isNullable: true },
                {
                    name: 'fuel_type',
                    type: 'enum',
                    enumName: 'fuel_type_enum',
                    enum: ['GASOLINE', 'DIESEL'],
                },
                { name: 'liters', type: 'decimal', precision: 12, scale: 3 },
                { name: 'amount', type: 'decimal', precision: 14, scale: 2 },
                { name: 'pump_photo_url', type: 'varchar' },
                {
                    name: 'cashback_rate_per_liter',
                    type: 'decimal',
                    precision: 12,
                    scale: 4,
                },
                { name: 'cashback_amount', type: 'decimal', precision: 14, scale: 2 },
                {
                    name: 'status',
                    type: 'enum',
                    enumName: 'transaction_status_enum',
                    enum: ['DRAFT', 'CONFIRMED', 'FLAGGED', 'CANCELLED'],
                    default: `'DRAFT'`,
                },
                { name: 'confirmed_at', type: 'timestamptz', isNullable: true },
                { name: 'cancellation_reason', type: 'varchar', isNullable: true },
                { name: 'is_flagged', type: 'boolean', default: false },
                { name: 'flag_reason', type: 'varchar', isNullable: true },
            ],
        }));
        await queryRunner.createIndex('transactions', new typeorm_1.TableIndex({
            name: 'uq_transactions_reference',
            isUnique: true,
            columnNames: ['reference'],
        }));
        await queryRunner.createIndex('transactions', new typeorm_1.TableIndex({
            name: 'idx_transactions_status',
            columnNames: ['status'],
        }));
        await queryRunner.createIndex('transactions', new typeorm_1.TableIndex({
            name: 'idx_transactions_driver_id',
            columnNames: ['driver_id'],
        }));
        await queryRunner.createIndex('transactions', new typeorm_1.TableIndex({
            name: 'idx_transactions_cashier_id',
            columnNames: ['cashier_id'],
        }));
        await queryRunner.createIndex('transactions', new typeorm_1.TableIndex({
            name: 'idx_transactions_station_id',
            columnNames: ['station_id'],
        }));
        await queryRunner.createIndex('transactions', new typeorm_1.TableIndex({
            name: 'idx_transactions_organization_id',
            columnNames: ['organization_id'],
        }));
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'cashback_entries',
            columns: [
                ...this.baseColumns(),
                { name: 'driver_id', type: 'uuid' },
                { name: 'station_id', type: 'uuid' },
                { name: 'station_brand_id', type: 'uuid' },
                { name: 'transaction_id', type: 'uuid' },
                {
                    name: 'source',
                    type: 'enum',
                    enumName: 'cashback_source_enum',
                    enum: ['TRANSACTION', 'ADJUSTMENT'],
                    default: `'TRANSACTION'`,
                },
                { name: 'liters', type: 'decimal', precision: 12, scale: 3 },
                { name: 'rate', type: 'decimal', precision: 12, scale: 4 },
                { name: 'amount', type: 'decimal', precision: 14, scale: 2 },
            ],
        }));
        await queryRunner.createIndex('cashback_entries', new typeorm_1.TableIndex({
            name: 'idx_cashback_entries_source',
            columnNames: ['source'],
        }));
        await queryRunner.createIndex('cashback_entries', new typeorm_1.TableIndex({
            name: 'idx_cashback_entries_driver_id',
            columnNames: ['driver_id'],
        }));
        await queryRunner.createIndex('cashback_entries', new typeorm_1.TableIndex({
            name: 'idx_cashback_entries_station_id',
            columnNames: ['station_id'],
        }));
        await queryRunner.createIndex('cashback_entries', new typeorm_1.TableIndex({
            name: 'idx_cashback_entries_station_brand_id',
            columnNames: ['station_brand_id'],
        }));
        await queryRunner.createIndex('cashback_entries', new typeorm_1.TableIndex({
            name: 'idx_cashback_entries_transaction_id',
            columnNames: ['transaction_id'],
        }));
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'kyc_records',
            columns: [
                ...this.baseColumns(),
                { name: 'entity_type', type: 'varchar', length: '30' },
                { name: 'entity_id', type: 'uuid' },
                { name: 'document_type', type: 'varchar', length: '80' },
                { name: 'document_url', type: 'varchar' },
                {
                    name: 'status',
                    type: 'enum',
                    enumName: 'kyc_status_enum',
                    enum: ['NOT_SUBMITTED', 'PENDING', 'APPROVED', 'REJECTED'],
                    default: `'PENDING'`,
                },
                { name: 'rejection_reason', type: 'varchar', isNullable: true },
                { name: 'reviewed_by_id', type: 'uuid', isNullable: true },
                { name: 'reviewed_at', type: 'timestamptz', isNullable: true },
            ],
        }));
        await queryRunner.createIndex('kyc_records', new typeorm_1.TableIndex({
            name: 'idx_kyc_records_status',
            columnNames: ['status'],
        }));
        await queryRunner.createIndex('kyc_records', new typeorm_1.TableIndex({
            name: 'idx_kyc_records_entity',
            columnNames: ['entity_type', 'entity_id'],
        }));
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'audit_logs',
            columns: [
                ...this.baseColumns(),
                {
                    name: 'action',
                    type: 'enum',
                    enumName: 'audit_action_enum',
                    enum: [
                        'USER_CREATED',
                        'USER_ACTIVATED',
                        'USER_SUSPENDED',
                        'ORGANIZATION_CREATED',
                        'STATION_BRAND_CREATED',
                        'STATION_CREATED',
                        'STAFF_CREATED',
                        'TRANSACTION_CREATED',
                        'TRANSACTION_CONFIRMED',
                        'TRANSACTION_CANCELLED',
                        'KYC_APPROVED',
                        'KYC_REJECTED',
                        'LOGIN_SUCCESS',
                        'LOGIN_FAILED',
                    ],
                },
                { name: 'actor_user_id', type: 'uuid', isNullable: true },
                {
                    name: 'entity_type',
                    type: 'varchar',
                    length: '50',
                    isNullable: true,
                },
                { name: 'entity_id', type: 'uuid', isNullable: true },
                { name: 'metadata', type: 'jsonb', isNullable: true },
                {
                    name: 'ip_address',
                    type: 'varchar',
                    length: '64',
                    isNullable: true,
                },
                { name: 'user_agent', type: 'varchar', isNullable: true },
            ],
        }));
        await queryRunner.createIndex('audit_logs', new typeorm_1.TableIndex({
            name: 'idx_audit_logs_action',
            columnNames: ['action'],
        }));
        await queryRunner.createIndex('audit_logs', new typeorm_1.TableIndex({
            name: 'idx_audit_logs_actor_user_id',
            columnNames: ['actor_user_id'],
        }));
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'fraud_alerts',
            columns: [
                ...this.baseColumns(),
                { name: 'transaction_id', type: 'uuid' },
                { name: 'rule_code', type: 'varchar', length: '100' },
                { name: 'reason', type: 'varchar' },
                { name: 'is_resolved', type: 'boolean', default: false },
                { name: 'resolved_by_id', type: 'uuid', isNullable: true },
                { name: 'resolved_at', type: 'timestamptz', isNullable: true },
            ],
        }));
        await queryRunner.createIndex('fraud_alerts', new typeorm_1.TableIndex({
            name: 'idx_fraud_alerts_is_resolved',
            columnNames: ['is_resolved'],
        }));
        await queryRunner.createIndex('fraud_alerts', new typeorm_1.TableIndex({
            name: 'idx_fraud_alerts_transaction_id',
            columnNames: ['transaction_id'],
        }));
        await queryRunner.createForeignKey('users', new typeorm_1.TableForeignKey({
            name: 'fk_users_activated_by_id',
            columnNames: ['activated_by_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'SET NULL',
        }));
        await queryRunner.createForeignKey('organizations', new typeorm_1.TableForeignKey({
            name: 'fk_organizations_owner_id',
            columnNames: ['owner_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
        }));
        await queryRunner.createForeignKeys('stations', [
            new typeorm_1.TableForeignKey({
                name: 'fk_stations_brand_id',
                columnNames: ['brand_id'],
                referencedTableName: 'station_brands',
                referencedColumnNames: ['id'],
            }),
            new typeorm_1.TableForeignKey({
                name: 'fk_stations_owner_id',
                columnNames: ['owner_id'],
                referencedTableName: 'users',
                referencedColumnNames: ['id'],
            }),
        ]);
        await queryRunner.createForeignKeys('station_staff_assignments', [
            new typeorm_1.TableForeignKey({
                name: 'fk_station_staff_assignments_user_id',
                columnNames: ['user_id'],
                referencedTableName: 'users',
                referencedColumnNames: ['id'],
            }),
            new typeorm_1.TableForeignKey({
                name: 'fk_station_staff_assignments_station_id',
                columnNames: ['station_id'],
                referencedTableName: 'stations',
                referencedColumnNames: ['id'],
            }),
        ]);
        await queryRunner.createForeignKeys('organization_staff_assignments', [
            new typeorm_1.TableForeignKey({
                name: 'fk_organization_staff_assignments_user_id',
                columnNames: ['user_id'],
                referencedTableName: 'users',
                referencedColumnNames: ['id'],
            }),
            new typeorm_1.TableForeignKey({
                name: 'fk_organization_staff_assignments_organization_id',
                columnNames: ['organization_id'],
                referencedTableName: 'organizations',
                referencedColumnNames: ['id'],
            }),
        ]);
        await queryRunner.createForeignKeys('driver_organization_memberships', [
            new typeorm_1.TableForeignKey({
                name: 'fk_driver_organization_memberships_driver_id',
                columnNames: ['driver_id'],
                referencedTableName: 'users',
                referencedColumnNames: ['id'],
            }),
            new typeorm_1.TableForeignKey({
                name: 'fk_driver_organization_memberships_organization_id',
                columnNames: ['organization_id'],
                referencedTableName: 'organizations',
                referencedColumnNames: ['id'],
            }),
        ]);
        await queryRunner.createForeignKeys('network_links', [
            new typeorm_1.TableForeignKey({
                name: 'fk_network_links_source_user_id',
                columnNames: ['source_user_id'],
                referencedTableName: 'users',
                referencedColumnNames: ['id'],
                onDelete: 'SET NULL',
            }),
            new typeorm_1.TableForeignKey({
                name: 'fk_network_links_source_organization_id',
                columnNames: ['source_organization_id'],
                referencedTableName: 'organizations',
                referencedColumnNames: ['id'],
                onDelete: 'SET NULL',
            }),
            new typeorm_1.TableForeignKey({
                name: 'fk_network_links_target_driver_id',
                columnNames: ['target_driver_id'],
                referencedTableName: 'users',
                referencedColumnNames: ['id'],
            }),
        ]);
        await queryRunner.createForeignKeys('transactions', [
            new typeorm_1.TableForeignKey({
                name: 'fk_transactions_driver_id',
                columnNames: ['driver_id'],
                referencedTableName: 'users',
                referencedColumnNames: ['id'],
            }),
            new typeorm_1.TableForeignKey({
                name: 'fk_transactions_cashier_id',
                columnNames: ['cashier_id'],
                referencedTableName: 'users',
                referencedColumnNames: ['id'],
            }),
            new typeorm_1.TableForeignKey({
                name: 'fk_transactions_station_id',
                columnNames: ['station_id'],
                referencedTableName: 'stations',
                referencedColumnNames: ['id'],
            }),
            new typeorm_1.TableForeignKey({
                name: 'fk_transactions_organization_id',
                columnNames: ['organization_id'],
                referencedTableName: 'organizations',
                referencedColumnNames: ['id'],
                onDelete: 'SET NULL',
            }),
        ]);
        await queryRunner.createForeignKeys('cashback_entries', [
            new typeorm_1.TableForeignKey({
                name: 'fk_cashback_entries_driver_id',
                columnNames: ['driver_id'],
                referencedTableName: 'users',
                referencedColumnNames: ['id'],
            }),
            new typeorm_1.TableForeignKey({
                name: 'fk_cashback_entries_station_id',
                columnNames: ['station_id'],
                referencedTableName: 'stations',
                referencedColumnNames: ['id'],
            }),
            new typeorm_1.TableForeignKey({
                name: 'fk_cashback_entries_station_brand_id',
                columnNames: ['station_brand_id'],
                referencedTableName: 'station_brands',
                referencedColumnNames: ['id'],
            }),
            new typeorm_1.TableForeignKey({
                name: 'fk_cashback_entries_transaction_id',
                columnNames: ['transaction_id'],
                referencedTableName: 'transactions',
                referencedColumnNames: ['id'],
            }),
        ]);
        await queryRunner.createForeignKey('fraud_alerts', new typeorm_1.TableForeignKey({
            name: 'fk_fraud_alerts_transaction_id',
            columnNames: ['transaction_id'],
            referencedTableName: 'transactions',
            referencedColumnNames: ['id'],
        }));
    }
    async down(queryRunner) {
        await queryRunner.dropTable('fraud_alerts', true);
        await queryRunner.dropTable('audit_logs', true);
        await queryRunner.dropTable('kyc_records', true);
        await queryRunner.dropTable('cashback_entries', true);
        await queryRunner.dropTable('transactions', true);
        await queryRunner.dropTable('network_links', true);
        await queryRunner.dropTable('driver_organization_memberships', true);
        await queryRunner.dropTable('organization_staff_assignments', true);
        await queryRunner.dropTable('station_staff_assignments', true);
        await queryRunner.dropTable('stations', true);
        await queryRunner.dropTable('station_brands', true);
        await queryRunner.dropTable('organizations', true);
        await queryRunner.dropTable('users', true);
        await queryRunner.query('DROP TYPE "audit_action_enum"');
        await queryRunner.query('DROP TYPE "cashback_source_enum"');
        await queryRunner.query('DROP TYPE "transaction_status_enum"');
        await queryRunner.query('DROP TYPE "fuel_type_enum"');
        await queryRunner.query('DROP TYPE "network_link_status_enum"');
        await queryRunner.query('DROP TYPE "network_link_type_enum"');
        await queryRunner.query('DROP TYPE "kyc_status_enum"');
        await queryRunner.query('DROP TYPE "account_status_enum"');
        await queryRunner.query('DROP TYPE "user_role_enum"');
    }
}
exports.InitFoundationSchema1775781478000 = InitFoundationSchema1775781478000;
//# sourceMappingURL=1775781478000-InitFoundationSchema.js.map