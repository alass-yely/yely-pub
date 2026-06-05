"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const audit_logs_module_1 = require("../audit-logs/audit-logs.module");
const cashback_entry_entity_1 = require("../cashback/entities/cashback-entry.entity");
const organization_entity_1 = require("../organizations/entities/organization.entity");
const pump_entity_1 = require("../stations/entities/pump.entity");
const station_entity_1 = require("../stations/entities/station.entity");
const stations_module_1 = require("../stations/stations.module");
const user_entity_1 = require("../users/entities/user.entity");
const transaction_entity_1 = require("./entities/transaction.entity");
const transactions_controller_1 = require("./transactions.controller");
const transactions_service_1 = require("./transactions.service");
let TransactionsModule = class TransactionsModule {
};
exports.TransactionsModule = TransactionsModule;
exports.TransactionsModule = TransactionsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                transaction_entity_1.Transaction,
                user_entity_1.User,
                station_entity_1.Station,
                pump_entity_1.Pump,
                organization_entity_1.Organization,
                cashback_entry_entity_1.CashbackEntry,
            ]),
            audit_logs_module_1.AuditLogsModule,
            stations_module_1.StationsModule,
        ],
        controllers: [transactions_controller_1.TransactionsController],
        providers: [transactions_service_1.TransactionsService, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard],
        exports: [transactions_service_1.TransactionsService],
    })
], TransactionsModule);
//# sourceMappingURL=transactions.module.js.map