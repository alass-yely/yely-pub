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
exports.OrganizationsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const list_query_dto_1 = require("../../common/dto/list-query.dto");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const organization_scope_guard_1 = require("../../common/guards/organization-scope.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const create_organization_dto_1 = require("./dto/create-organization.dto");
const update_organization_dto_1 = require("./dto/update-organization.dto");
const organizations_service_1 = require("./organizations.service");
let OrganizationsController = class OrganizationsController {
    organizationsService;
    constructor(organizationsService) {
        this.organizationsService = organizationsService;
    }
    findAll(query) {
        return this.organizationsService.findAll(query);
    }
    findById(id) {
        return this.organizationsService.findById(id);
    }
    create(dto) {
        return this.organizationsService.create(dto);
    }
    update(id, dto) {
        return this.organizationsService.update(id, dto);
    }
    activate(id) {
        return this.organizationsService.activate(id);
    }
    suspend(id) {
        return this.organizationsService.suspend(id);
    }
};
exports.OrganizationsController = OrganizationsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister les organisations' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste des organisations' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Opération réservée à YELY_ADMIN' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [list_query_dto_1.ListQueryDto]),
    __metadata("design:returntype", Promise)
], OrganizationsController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir une organisation par identifiant' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: "Identifiant de l'organisation", format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Organisation trouvée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Organisation introuvable' }),
    (0, swagger_1.ApiForbiddenResponse)({
        description: 'Opération réservée à ORG_MANAGER, ORG_OWNER ou YELY_ADMIN',
    }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.ORG_MANAGER, user_role_enum_1.UserRole.ORG_OWNER, user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard, organization_scope_guard_1.OrganizationScopeGuard),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OrganizationsController.prototype, "findById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Créer une organisation' }),
    (0, swagger_1.ApiBody)({ type: create_organization_dto_1.CreateOrganizationDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Organisation créée' }),
    (0, swagger_1.ApiConflictResponse)({ description: "Code d'affiliation déjà existant" }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Owner introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_organization_dto_1.CreateOrganizationDto]),
    __metadata("design:returntype", Promise)
], OrganizationsController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Mettre à jour une organisation' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: "Identifiant de l'organisation", format: 'uuid' }),
    (0, swagger_1.ApiBody)({ type: update_organization_dto_1.UpdateOrganizationDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Organisation mise à jour' }),
    (0, swagger_1.ApiConflictResponse)({ description: "Code d'affiliation déjà existant" }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Organisation introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_organization_dto_1.UpdateOrganizationDto]),
    __metadata("design:returntype", Promise)
], OrganizationsController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Activer une organisation' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: "Identifiant de l'organisation", format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Organisation activée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Organisation introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Patch)(':id/activate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OrganizationsController.prototype, "activate", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Suspendre une organisation' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: "Identifiant de l'organisation", format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Organisation suspendue' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Organisation introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Patch)(':id/suspend'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OrganizationsController.prototype, "suspend", null);
exports.OrganizationsController = OrganizationsController = __decorate([
    (0, swagger_1.ApiTags)('Organizations'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('organizations'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard),
    __metadata("design:paramtypes", [organizations_service_1.OrganizationsService])
], OrganizationsController);
//# sourceMappingURL=organizations.controller.js.map