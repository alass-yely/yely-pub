"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CashbackModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const station_brand_entity_1 = require("../station-brands/entities/station-brand.entity");
const station_entity_1 = require("../stations/entities/station.entity");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const user_entity_1 = require("../users/entities/user.entity");
const cashback_controller_1 = require("./cashback.controller");
const cashback_service_1 = require("./cashback.service");
const cashback_entry_entity_1 = require("./entities/cashback-entry.entity");
let CashbackModule = class CashbackModule {
};
exports.CashbackModule = CashbackModule;
exports.CashbackModule = CashbackModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                cashback_entry_entity_1.CashbackEntry,
                transaction_entity_1.Transaction,
                station_brand_entity_1.StationBrand,
                station_entity_1.Station,
                user_entity_1.User,
            ]),
        ],
        controllers: [cashback_controller_1.CashbackController],
        providers: [cashback_service_1.CashbackService, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard],
        exports: [cashback_service_1.CashbackService],
    })
], CashbackModule);
//# sourceMappingURL=cashback.module.js.map