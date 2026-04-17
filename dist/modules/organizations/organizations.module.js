"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrganizationsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const organization_scope_guard_1 = require("../../common/guards/organization-scope.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const audit_log_entity_1 = require("../audit-logs/entities/audit-log.entity");
const users_module_1 = require("../users/users.module");
const organization_staff_assignment_entity_1 = require("./entities/organization-staff-assignment.entity");
const organization_lead_entity_1 = require("./entities/organization-lead.entity");
const organization_entity_1 = require("./entities/organization.entity");
const organizations_public_controller_1 = require("./organizations-public.controller");
const organizations_controller_1 = require("./organizations.controller");
const organizations_service_1 = require("./organizations.service");
let OrganizationsModule = class OrganizationsModule {
};
exports.OrganizationsModule = OrganizationsModule;
exports.OrganizationsModule = OrganizationsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                organization_entity_1.Organization,
                organization_staff_assignment_entity_1.OrganizationStaffAssignment,
                organization_lead_entity_1.OrganizationLead,
                audit_log_entity_1.AuditLog,
            ]),
            users_module_1.UsersModule,
        ],
        controllers: [organizations_controller_1.OrganizationsController, organizations_public_controller_1.OrganizationsPublicController],
        providers: [
            organizations_service_1.OrganizationsService,
            account_active_guard_1.AccountActiveGuard,
            roles_guard_1.RolesGuard,
            organization_scope_guard_1.OrganizationScopeGuard,
        ],
        exports: [organizations_service_1.OrganizationsService],
    })
], OrganizationsModule);
//# sourceMappingURL=organizations.module.js.map