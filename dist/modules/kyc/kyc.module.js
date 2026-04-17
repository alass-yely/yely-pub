"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.KycModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const audit_logs_module_1 = require("../audit-logs/audit-logs.module");
const organization_entity_1 = require("../organizations/entities/organization.entity");
const station_entity_1 = require("../stations/entities/station.entity");
const kyc_controller_1 = require("./kyc.controller");
const kyc_service_1 = require("./kyc.service");
const kyc_record_entity_1 = require("./entities/kyc-record.entity");
let KycModule = class KycModule {
};
exports.KycModule = KycModule;
exports.KycModule = KycModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([kyc_record_entity_1.KycRecord, station_entity_1.Station, organization_entity_1.Organization]), audit_logs_module_1.AuditLogsModule],
        controllers: [kyc_controller_1.KycController],
        providers: [kyc_service_1.KycService, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard],
        exports: [kyc_service_1.KycService],
    })
], KycModule);
//# sourceMappingURL=kyc.module.js.map