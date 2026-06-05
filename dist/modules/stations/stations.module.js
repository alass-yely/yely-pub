"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StationsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const station_scope_guard_1 = require("../../common/guards/station-scope.guard");
const audit_log_entity_1 = require("../audit-logs/entities/audit-log.entity");
const station_brand_entity_1 = require("../station-brands/entities/station-brand.entity");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const user_entity_1 = require("../users/entities/user.entity");
const users_module_1 = require("../users/users.module");
const admin_stations_controller_1 = require("./admin-stations.controller");
const station_managers_controller_1 = require("./station-managers.controller");
const station_managers_service_1 = require("./station-managers.service");
const station_cashiers_controller_1 = require("./station-cashiers.controller");
const station_cashiers_service_1 = require("./station-cashiers.service");
const station_pumps_controller_1 = require("./station-pumps.controller");
const station_pumps_service_1 = require("./station-pumps.service");
const station_work_sessions_controller_1 = require("./station-work-sessions.controller");
const station_work_sessions_service_1 = require("./station-work-sessions.service");
const station_staff_assignment_entity_1 = require("./entities/station-staff-assignment.entity");
const pump_entity_1 = require("./entities/pump.entity");
const station_work_session_entity_1 = require("./entities/station-work-session.entity");
const station_entity_1 = require("./entities/station.entity");
const stations_controller_1 = require("./stations.controller");
const stations_service_1 = require("./stations.service");
let StationsModule = class StationsModule {
};
exports.StationsModule = StationsModule;
exports.StationsModule = StationsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                station_entity_1.Station,
                station_brand_entity_1.StationBrand,
                transaction_entity_1.Transaction,
                station_staff_assignment_entity_1.StationStaffAssignment,
                audit_log_entity_1.AuditLog,
                user_entity_1.User,
                pump_entity_1.Pump,
                station_work_session_entity_1.StationWorkSession,
            ]),
            users_module_1.UsersModule,
        ],
        controllers: [
            stations_controller_1.StationsController,
            admin_stations_controller_1.AdminStationsController,
            station_managers_controller_1.StationManagersController,
            station_cashiers_controller_1.StationCashiersController,
            station_pumps_controller_1.StationPumpsController,
            station_work_sessions_controller_1.StationWorkSessionsController,
        ],
        providers: [
            stations_service_1.StationsService,
            station_managers_service_1.StationManagersService,
            station_cashiers_service_1.StationCashiersService,
            station_pumps_service_1.StationPumpsService,
            station_work_sessions_service_1.StationWorkSessionsService,
            account_active_guard_1.AccountActiveGuard,
            roles_guard_1.RolesGuard,
            station_scope_guard_1.StationScopeGuard,
        ],
        exports: [stations_service_1.StationsService, station_work_sessions_service_1.StationWorkSessionsService],
    })
], StationsModule);
//# sourceMappingURL=stations.module.js.map