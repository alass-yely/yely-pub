"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrganizationsMeController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const create_organization_manager_dto_1 = require("./dto/create-organization-manager.dto");
const organization_me_pagination_query_dto_1 = require("./dto/organization-me-pagination-query.dto");
const update_organization_me_profile_dto_1 = require("./dto/update-organization-me-profile.dto");
const organization_dashboard_service_1 = require("./organization-dashboard.service");
let OrganizationsMeController = class OrganizationsMeController {
    organizationDashboardService;
    constructor(organizationDashboardService) {
        this.organizationDashboardService = organizationDashboardService;
    }
    getDashboardOverview(user) {
        return this.organizationDashboardService.getOrganizationsMeDashboardOverview(user.id, user.role);
    }
    getDashboardDrivers(user, query) {
        return this.organizationDashboardService.getOrganizationsMeDashboardDrivers(user.id, user.role, query.page, query.pageSize);
    }
    getDashboardStaff(user, query) {
        return this.organizationDashboardService.getOrganizationsMeDashboardStaff(user.id, user.role, query.page, query.pageSize);
    }
    getMeProfile(user) {
        return this.organizationDashboardService.getOrganizationMeProfile(user.id, user.role);
    }
    updateMeProfile(user, dto) {
        return this.organizationDashboardService.updateOrganizationMeProfile(user.id, user.role, dto);
    }
    createManager(user, dto) {
        return this.organizationDashboardService.createOrganizationManager(user.id, user.role, dto);
    }
};
exports.OrganizationsMeController = OrganizationsMeController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: "Overview dashboard de l'organisation courante" }),
    (0, swagger_1.ApiOkResponse)({ description: 'Overview organisation retournée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Contexte organisation introuvable' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Rôle non autorisé' }),
    (0, common_1.Get)('dashboard/overview'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OrganizationsMeController.prototype, "getDashboardOverview", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister les chauffeurs affiliés à mon organisation' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Chauffeurs affiliés retournés' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Contexte organisation introuvable' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Rôle non autorisé' }),
    (0, common_1.Get)('dashboard/drivers'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, organization_me_pagination_query_dto_1.OrganizationMePaginationQueryDto]),
    __metadata("design:returntype", Promise)
], OrganizationsMeController.prototype, "getDashboardDrivers", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: "Lister les managers de l'organisation courante" }),
    (0, swagger_1.ApiOkResponse)({ description: 'Managers organisation retournés' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Contexte organisation introuvable' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Rôle non autorisé' }),
    (0, common_1.Get)('dashboard/staff'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, organization_me_pagination_query_dto_1.OrganizationMePaginationQueryDto]),
    __metadata("design:returntype", Promise)
], OrganizationsMeController.prototype, "getDashboardStaff", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer mon profil organisation' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Profil organisation retourné' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Utilisateur ou organisation introuvable' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Rôle non autorisé' }),
    (0, common_1.Get)('profile'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OrganizationsMeController.prototype, "getMeProfile", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Mettre à jour mon profil organisation' }),
    (0, swagger_1.ApiBody)({ type: update_organization_me_profile_dto_1.UpdateOrganizationMeProfileDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Profil mis à jour' }),
    (0, swagger_1.ApiConflictResponse)({
        description: 'Téléphone ou email déjà utilisés',
    }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Utilisateur ou organisation introuvable' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Rôle non autorisé' }),
    (0, common_1.Patch)('profile'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_organization_me_profile_dto_1.UpdateOrganizationMeProfileDto]),
    __metadata("design:returntype", Promise)
], OrganizationsMeController.prototype, "updateMeProfile", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: "Créer un manager pour l'organisation courante" }),
    (0, swagger_1.ApiBody)({ type: create_organization_manager_dto_1.CreateOrganizationManagerDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Manager créé' }),
    (0, swagger_1.ApiConflictResponse)({
        description: 'Téléphone ou email déjà utilisés',
    }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Contexte organisation introuvable' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Rôle non autorisé' }),
    (0, common_1.Post)('staff/managers'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_organization_manager_dto_1.CreateOrganizationManagerDto]),
    __metadata("design:returntype", Promise)
], OrganizationsMeController.prototype, "createManager", null);
exports.OrganizationsMeController = OrganizationsMeController = __decorate([
    (0, swagger_1.ApiTags)('Organizations Me'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('organizations/me'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.ORG_OWNER, user_role_enum_1.UserRole.ORG_MANAGER, user_role_enum_1.UserRole.YELY_ADMIN),
    __metadata("design:paramtypes", [organization_dashboard_service_1.OrganizationDashboardService])
], OrganizationsMeController);
//# sourceMappingURL=organizations-me.controller.js.map