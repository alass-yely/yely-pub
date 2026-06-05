"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrganizationDashboardModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const driver_organization_membership_entity_1 = require("../organizations/entities/driver-organization-membership.entity");
const organization_staff_assignment_entity_1 = require("../organizations/entities/organization-staff-assignment.entity");
const organization_entity_1 = require("../organizations/entities/organization.entity");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const user_entity_1 = require("../users/entities/user.entity");
const organization_dashboard_controller_1 = require("./organization-dashboard.controller");
const organization_dashboard_service_1 = require("./organization-dashboard.service");
const organizations_me_controller_1 = require("./organizations-me.controller");
let OrganizationDashboardModule = class OrganizationDashboardModule {
};
exports.OrganizationDashboardModule = OrganizationDashboardModule;
exports.OrganizationDashboardModule = OrganizationDashboardModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                organization_entity_1.Organization,
                user_entity_1.User,
                driver_organization_membership_entity_1.DriverOrganizationMembership,
                organization_staff_assignment_entity_1.OrganizationStaffAssignment,
                transaction_entity_1.Transaction,
            ]),
        ],
        controllers: [organization_dashboard_controller_1.OrganizationDashboardController, organizations_me_controller_1.OrganizationsMeController],
        providers: [organization_dashboard_service_1.OrganizationDashboardService, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard],
    })
], OrganizationDashboardModule);
//# sourceMappingURL=organization-dashboard.module.js.map