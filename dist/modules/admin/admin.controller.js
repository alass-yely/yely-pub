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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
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
    getTransactionsSummary() {
        return this.adminService.getTransactionsSummary();
    }
    getStationsSummary() {
        return this.adminService.getStationsSummary();
    }
    getOrganizationsSummary() {
        return this.adminService.getOrganizationsSummary();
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