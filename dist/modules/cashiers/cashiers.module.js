"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CashiersModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const cashiers_controller_1 = require("./cashiers.controller");
const cashiers_service_1 = require("./cashiers.service");
let CashiersModule = class CashiersModule {
};
exports.CashiersModule = CashiersModule;
exports.CashiersModule = CashiersModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([transaction_entity_1.Transaction])],
        controllers: [cashiers_controller_1.CashiersController],
        providers: [cashiers_service_1.CashiersService, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard],
        exports: [cashiers_service_1.CashiersService],
    })
], CashiersModule);
//# sourceMappingURL=cashiers.module.js.map