"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toTypeOrmOptions = exports.toDataSourceOptions = exports.createDatabaseConfig = exports.DATABASE_MIGRATIONS = exports.DATABASE_ENTITIES = void 0;
const config_1 = require("@nestjs/config");
const path_1 = require("path");
const audit_log_entity_1 = require("../modules/audit-logs/entities/audit-log.entity");
const cashback_entry_entity_1 = require("../modules/cashback/entities/cashback-entry.entity");
const fraud_alert_entity_1 = require("../modules/fraud/entities/fraud-alert.entity");
const kyc_record_entity_1 = require("../modules/kyc/entities/kyc-record.entity");
const network_link_entity_1 = require("../modules/network/entities/network-link.entity");
const notification_entity_1 = require("../modules/notifications/entities/notification.entity");
const driver_organization_membership_entity_1 = require("../modules/organizations/entities/driver-organization-membership.entity");
const organization_lead_entity_1 = require("../modules/organizations/entities/organization-lead.entity");
const organization_staff_assignment_entity_1 = require("../modules/organizations/entities/organization-staff-assignment.entity");
const organization_entity_1 = require("../modules/organizations/entities/organization.entity");
const station_brand_entity_1 = require("../modules/station-brands/entities/station-brand.entity");
const pump_entity_1 = require("../modules/stations/entities/pump.entity");
const station_staff_assignment_entity_1 = require("../modules/stations/entities/station-staff-assignment.entity");
const station_work_session_entity_1 = require("../modules/stations/entities/station-work-session.entity");
const station_entity_1 = require("../modules/stations/entities/station.entity");
const transaction_entity_1 = require("../modules/transactions/entities/transaction.entity");
const user_entity_1 = require("../modules/users/entities/user.entity");
exports.DATABASE_ENTITIES = [
    user_entity_1.User,
    organization_entity_1.Organization,
    station_brand_entity_1.StationBrand,
    station_entity_1.Station,
    pump_entity_1.Pump,
    station_staff_assignment_entity_1.StationStaffAssignment,
    station_work_session_entity_1.StationWorkSession,
    organization_staff_assignment_entity_1.OrganizationStaffAssignment,
    driver_organization_membership_entity_1.DriverOrganizationMembership,
    organization_lead_entity_1.OrganizationLead,
    network_link_entity_1.NetworkLink,
    transaction_entity_1.Transaction,
    cashback_entry_entity_1.CashbackEntry,
    kyc_record_entity_1.KycRecord,
    audit_log_entity_1.AuditLog,
    fraud_alert_entity_1.FraudAlert,
    notification_entity_1.Notification,
];
const resolveMigrationPaths = () => {
    const isTsNodeRuntime = process.argv.some((arg) => arg.includes('ts-node')) ||
        process.execArgv.some((arg) => arg.includes('ts-node'));
    if (isTsNodeRuntime) {
        return [(0, path_1.join)(process.cwd(), 'src/database/migrations/*.ts')];
    }
    return [(0, path_1.join)(process.cwd(), 'dist/database/migrations/*.js')];
};
exports.DATABASE_MIGRATIONS = resolveMigrationPaths();
const isEnabled = (value) => value?.toLowerCase() === 'true';
const resolveLogging = (env) => {
    if (env.DB_LOGGING !== undefined) {
        return isEnabled(env.DB_LOGGING);
    }
    return env.NODE_ENV === 'development';
};
const createDatabaseConfig = (env) => ({
    type: 'postgres',
    host: env.DB_HOST ?? 'localhost',
    port: Number.parseInt(env.DB_PORT ?? '5432', 10),
    username: env.DB_USERNAME ?? 'postgres',
    password: env.DB_PASSWORD ?? 'postgres',
    database: env.DB_NAME ?? 'yely_v3',
    synchronize: false,
    autoLoadEntities: false,
    logging: resolveLogging(env),
    entities: exports.DATABASE_ENTITIES,
    migrations: exports.DATABASE_MIGRATIONS,
});
exports.createDatabaseConfig = createDatabaseConfig;
exports.default = (0, config_1.registerAs)('database', () => {
    return (0, exports.createDatabaseConfig)(process.env);
});
const toDataSourceOptions = (config) => ({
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
exports.toDataSourceOptions = toDataSourceOptions;
const toTypeOrmOptions = (config) => ({
    ...(0, exports.toDataSourceOptions)(config),
    autoLoadEntities: config.autoLoadEntities,
});
exports.toTypeOrmOptions = toTypeOrmOptions;
//# sourceMappingURL=database.config.js.map