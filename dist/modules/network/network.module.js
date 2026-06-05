"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NetworkModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const driver_organization_membership_entity_1 = require("../organizations/entities/driver-organization-membership.entity");
const organization_entity_1 = require("../organizations/entities/organization.entity");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const user_entity_1 = require("../users/entities/user.entity");
const network_affiliations_controller_1 = require("./network-affiliations.controller");
const network_controller_1 = require("./network.controller");
const network_public_controller_1 = require("./network-public.controller");
const network_service_1 = require("./network.service");
const network_link_entity_1 = require("./entities/network-link.entity");
let NetworkModule = class NetworkModule {
};
exports.NetworkModule = NetworkModule;
exports.NetworkModule = NetworkModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                network_link_entity_1.NetworkLink,
                user_entity_1.User,
                organization_entity_1.Organization,
                driver_organization_membership_entity_1.DriverOrganizationMembership,
                transaction_entity_1.Transaction,
            ]),
        ],
        controllers: [
            network_controller_1.NetworkController,
            network_affiliations_controller_1.NetworkAffiliationsController,
            network_public_controller_1.NetworkPublicController,
        ],
        providers: [network_service_1.NetworkService, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard],
        exports: [network_service_1.NetworkService],
    })
], NetworkModule);
//# sourceMappingURL=network.module.js.map