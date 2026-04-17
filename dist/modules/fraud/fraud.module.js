"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FraudModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const fraud_controller_1 = require("./fraud.controller");
const fraud_service_1 = require("./fraud.service");
const fraud_alert_entity_1 = require("./entities/fraud-alert.entity");
let FraudModule = class FraudModule {
};
exports.FraudModule = FraudModule;
exports.FraudModule = FraudModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([fraud_alert_entity_1.FraudAlert, transaction_entity_1.Transaction])],
        controllers: [fraud_controller_1.FraudController],
        providers: [fraud_service_1.FraudService, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard],
        exports: [fraud_service_1.FraudService],
    })
], FraudModule);
//# sourceMappingURL=fraud.module.js.map