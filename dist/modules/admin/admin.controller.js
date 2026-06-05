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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const admin_users_query_dto_1 = require("./dto/admin-users-query.dto");
const create_station_owner_dto_1 = require("./dto/create-station-owner.dto");
const admin_service_1 = require("./admin.service");
let AdminController = class AdminController {
    adminService;
    constructor(adminService) {
        this.adminService = adminService;
    }
    getDashboard() {
        return this.adminService.getDashboard();
    }
    getUsersSummary() {
        return this.adminService.getUsersSummary();
    }
    getUsers(query) {
        return this.adminService.findAllUsers(query);
    }
    getTransactionsSummary() {
        return this.adminService.getTransactionsSummary();
    }
    getStationsSummary() {
        return this.adminService.getStationsSummary();
    }
    getOrganizationsSummary() {
        return this.adminService.getOrganizationsSummary();
    }
    createStationOwner(dto) {
        return this.adminService.createStationOwner(dto);
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer le dashboard global admin' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Dashboard admin retourné' }),
    (0, common_1.Get)('dashboard'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getDashboard", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer le résumé global utilisateurs' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Résumé utilisateurs retourné' }),
    (0, common_1.Get)('users/summary'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getUsersSummary", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister les utilisateurs (admin)' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste paginée des utilisateurs' }),
    (0, common_1.Get)('users'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_users_query_dto_1.AdminUsersQueryDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getUsers", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer le résumé global transactions' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Résumé transactions retourné' }),
    (0, common_1.Get)('transactions/summary'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getTransactionsSummary", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer le résumé global stations' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Résumé stations retourné' }),
    (0, common_1.Get)('stations/summary'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getStationsSummary", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer le résumé global organisations' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Résumé organisations retourné' }),
    (0, common_1.Get)('organizations/summary'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getOrganizationsSummary", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Créer un compte propriétaire de station ACTIVE (rôle forcé STATION_OWNER)',
    }),
    (0, swagger_1.ApiCreatedResponse)({
        description: 'Compte station owner créé avec succès',
    }),
    (0, swagger_1.ApiBadRequestResponse)({ description: 'Payload invalide' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à YELY_ADMIN actif' }),
    (0, swagger_1.ApiConflictResponse)({ description: 'Téléphone déjà utilisé' }),
    (0, common_1.Post)('station-owners'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_station_owner_dto_1.CreateStationOwnerDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createStationOwner", null);
exports.AdminController = AdminController = __decorate([
    (0, swagger_1.ApiTags)('Admin'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('admin'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à YELY_ADMIN' }),
    __metadata("design:paramtypes", [admin_service_1.AdminService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map