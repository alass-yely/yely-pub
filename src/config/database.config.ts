import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { join } from 'path';
import { DataSourceOptions } from 'typeorm';
import { AuditLog } from '../modules/audit-logs/entities/audit-log.entity';
import { CashbackEntry } from '../modules/cashback/entities/cashback-entry.entity';
import { FraudAlert } from '../modules/fraud/entities/fraud-alert.entity';
import { KycRecord } from '../modules/kyc/entities/kyc-record.entity';
import { NetworkLink } from '../modules/network/entities/network-link.entity';
import { Notification } from '../modules/notifications/entities/notification.entity';
import { DriverOrganizationMembership } from '../modules/organizations/entities/driver-organization-membership.entity';
import { OrganizationLead } from '../modules/organizations/entities/organization-lead.entity';
import { OrganizationStaffAssignment } from '../modules/organizations/entities/organization-staff-assignment.entity';
import { Organization } from '../modules/organizations/entities/organization.entity';
import { StationBrand } from '../modules/station-brands/entities/station-brand.entity';
import { Pump } from '../modules/stations/entities/pump.entity';
import { StationStaffAssignment } from '../modules/stations/entities/station-staff-assignment.entity';
import { StationWorkSession } from '../modules/stations/entities/station-work-session.entity';
import { Station } from '../modules/stations/entities/station.entity';
import { Transaction } from '../modules/transactions/entities/transaction.entity';
import { User } from '../modules/users/entities/user.entity';

type DatabaseEntities = NonNullable<DataSourceOptions['entities']>;

export const DATABASE_ENTITIES: DatabaseEntities = [
  User,
  Organization,
  StationBrand,
  Station,
  Pump,
  StationStaffAssignment,
  StationWorkSession,
  OrganizationStaffAssignment,
  DriverOrganizationMembership,
  OrganizationLead,
  NetworkLink,
  Transaction,
  CashbackEntry,
  KycRecord,
  AuditLog,
  FraudAlert,
  Notification,
];

const resolveMigrationPaths = (): string[] => {
  const isTsNodeRuntime =
    process.argv.some((arg) => arg.includes('ts-node')) ||
    process.execArgv.some((arg) => arg.includes('ts-node'));

  if (isTsNodeRuntime) {
    return [join(process.cwd(), 'src/database/migrations/*.ts')];
  }

  return [join(process.cwd(), 'dist/database/migrations/*.js')];
};

export const DATABASE_MIGRATIONS = resolveMigrationPaths();

export interface DatabaseConfig {
  type: 'postgres';
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  synchronize: false;
  autoLoadEntities: false;
  logging: boolean;
  entities: DatabaseEntities;
  migrations: string[];
}

const isEnabled = (value: string | undefined): boolean =>
  value?.toLowerCase() === 'true';

const resolveLogging = (env: NodeJS.ProcessEnv): boolean => {
  if (env.DB_LOGGING !== undefined) {
    return isEnabled(env.DB_LOGGING);
  }

  return env.NODE_ENV === 'development';
};

export const createDatabaseConfig = (env: NodeJS.ProcessEnv): DatabaseConfig => ({
  type: 'postgres',
  host: env.DB_HOST ?? 'localhost',
  port: Number.parseInt(env.DB_PORT ?? '5432', 10),
  username: env.DB_USERNAME ?? 'postgres',
  password: env.DB_PASSWORD ?? 'postgres',
  database: env.DB_NAME ?? 'yely_v3',
  synchronize: false,
  autoLoadEntities: false,
  logging: resolveLogging(env),
  entities: DATABASE_ENTITIES,
  migrations: DATABASE_MIGRATIONS,
});

export default registerAs('database', (): DatabaseConfig => {
  return createDatabaseConfig(process.env);
});

export const toDataSourceOptions = (
  config: DatabaseConfig,
): DataSourceOptions => ({
  type: config.type,
  host: config.host,
  port: config.port,
  username: config.username,
  password: config.password,
  database: config.database,
  synchronize: config.synchronize,
  logging: config.logging,
  entities: config.entities,
  migrations: config.migrations,
});

export const toTypeOrmOptions = (
  config: DatabaseConfig,
): TypeOrmModuleOptions => ({
  ...toDataSourceOptions(config),
  autoLoadEntities: config.autoLoadEntities,
});
