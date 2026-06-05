"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
const passport_1 = require("@nestjs/passport");
const typeorm_1 = require("@nestjs/typeorm");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const audit_logs_module_1 = require("../audit-logs/audit-logs.module");
const network_link_entity_1 = require("../network/entities/network-link.entity");
const organization_entity_1 = require("../organizations/entities/organization.entity");
const pump_entity_1 = require("../stations/entities/pump.entity");
const station_staff_assignment_entity_1 = require("../stations/entities/station-staff-assignment.entity");
const station_entity_1 = require("../stations/entities/station.entity");
const user_entity_1 = require("../users/entities/user.entity");
const users_module_1 = require("../users/users.module");
const auth_controller_1 = require("./auth.controller");
const auth_service_1 = require("./auth.service");
const jwt_strategy_1 = require("./jwt.strategy");
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        imports: [
            passport_1.PassportModule.register({ defaultStrategy: 'jwt' }),
            jwt_1.JwtModule.registerAsync({
                inject: [config_1.ConfigService],
                useFactory: (configService) => {
                    const authConfig = configService.get('auth');
                    if (!authConfig) {
                        throw new Error('Auth configuration is missing');
                    }
                    return {
                        secret: authConfig.accessSecret,
                        signOptions: {
                            expiresIn: authConfig.accessExpiresIn,
                        },
                    };
                },
            }),
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                network_link_entity_1.NetworkLink,
                organization_entity_1.Organization,
                station_entity_1.Station,
                pump_entity_1.Pump,
                station_staff_assignment_entity_1.StationStaffAssignment,
            ]),
            audit_logs_module_1.AuditLogsModule,
            users_module_1.UsersModule,
        ],
        controllers: [auth_controller_1.AuthController],
        providers: [auth_service_1.AuthService, jwt_strategy_1.JwtStrategy, account_active_guard_1.AccountActiveGuard],
        exports: [auth_service_1.AuthService],
    })
], AuthModule);
//# sourceMappingURL=auth.module.js.map