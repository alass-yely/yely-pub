"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const app_config_1 = __importDefault(require("./config/app.config"));
const auth_config_1 = __importDefault(require("./config/auth.config"));
const database_config_1 = __importStar(require("./config/database.config"));
const auth_module_1 = require("./modules/auth/auth.module");
const admin_module_1 = require("./modules/admin/admin.module");
const audit_logs_module_1 = require("./modules/audit-logs/audit-logs.module");
const cashback_module_1 = require("./modules/cashback/cashback.module");
const cashiers_module_1 = require("./modules/cashiers/cashiers.module");
const drivers_module_1 = require("./modules/drivers/drivers.module");
const fraud_module_1 = require("./modules/fraud/fraud.module");
const kyc_module_1 = require("./modules/kyc/kyc.module");
const network_module_1 = require("./modules/network/network.module");
const notifications_module_1 = require("./modules/notifications/notifications.module");
const organization_dashboard_module_1 = require("./modules/organization-dashboard/organization-dashboard.module");
const organizations_module_1 = require("./modules/organizations/organizations.module");
const staff_module_1 = require("./modules/staff/staff.module");
const station_dashboard_module_1 = require("./modules/station-dashboard/station-dashboard.module");
const station_brands_module_1 = require("./modules/station-brands/station-brands.module");
const stations_module_1 = require("./modules/stations/stations.module");
const transactions_module_1 = require("./modules/transactions/transactions.module");
const uploads_module_1 = require("./modules/uploads/uploads.module");
const users_module_1 = require("./modules/users/users.module");
const env_validation_1 = require("./config/env.validation");
const redis_config_1 = __importDefault(require("./config/redis.config"));
const swagger_config_1 = __importDefault(require("./config/swagger.config"));
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: ['.env'],
                validate: env_validation_1.validateEnv,
                load: [app_config_1.default, auth_config_1.default, database_config_1.default, redis_config_1.default, swagger_config_1.default],
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (configService) => {
                    const database = configService.get('database');
                    if (!database) {
                        throw new Error('Database configuration is missing');
                    }
                    return (0, database_config_1.toTypeOrmOptions)(database);
                },
            }),
            users_module_1.UsersModule,
            auth_module_1.AuthModule,
            admin_module_1.AdminModule,
            audit_logs_module_1.AuditLogsModule,
            drivers_module_1.DriversModule,
            fraud_module_1.FraudModule,
            kyc_module_1.KycModule,
            notifications_module_1.NotificationsModule,
            network_module_1.NetworkModule,
            organization_dashboard_module_1.OrganizationDashboardModule,
            organizations_module_1.OrganizationsModule,
            staff_module_1.StaffModule,
            station_dashboard_module_1.StationDashboardModule,
            station_brands_module_1.StationBrandsModule,
            stations_module_1.StationsModule,
            transactions_module_1.TransactionsModule,
            cashback_module_1.CashbackModule,
            cashiers_module_1.CashiersModule,
            uploads_module_1.UploadsModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map