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
exports.StationDashboardController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const pagination_query_dto_1 = require("../../common/dtos/pagination-query.dto");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const station_dashboard_transactions_query_dto_1 = require("./dto/station-dashboard-transactions-query.dto");
const station_dashboard_service_1 = require("./station-dashboard.service");
let StationDashboardController = class StationDashboardController {
    stationDashboardService;
    constructor(stationDashboardService) {
        this.stationDashboardService = stationDashboardService;
    }
    getMeOverview(user) {
        return this.stationDashboardService.getMeOverview(user.id, user.role);
    }
    getMeTransactions(user, query) {
        return this.stationDashboardService.getMeTransactions(user.id, user.role, query);
    }
    getMeStaff(user, query) {
        return this.stationDashboardService.getMeStaff(user.id, user.role, query.page, query.limit);
    }
    getMeDrivers(user, query) {
        return this.stationDashboardService.getMeDrivers(user.id, user.role, query.page, query.limit);
    }
};
exports.StationDashboardController = StationDashboardController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: "Vue d'ensemble dashboard station du user connecté" }),
    (0, swagger_1.ApiOkResponse)({ description: 'Overview station retournée' }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: 'Contexte station indisponible pour YELY_ADMIN sur /me',
    }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Aucun contexte station trouvé' }),
    (0, swagger_1.ApiForbiddenResponse)({
        description: 'Accès réservé à STATION_OWNER, STATION_MANAGER ou YELY_ADMIN',
    }),
    (0, common_1.Get)('me/overview'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StationDashboardController.prototype, "getMeOverview", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister les transactions de ma station' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste paginée des transactions station' }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: 'Contexte station indisponible pour YELY_ADMIN sur /me',
    }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Aucun contexte station trouvé' }),
    (0, swagger_1.ApiForbiddenResponse)({
        description: 'Accès réservé à STATION_OWNER, STATION_MANAGER ou YELY_ADMIN',
    }),
    (0, common_1.Get)('me/transactions'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, station_dashboard_transactions_query_dto_1.StationDashboardTransactionsQueryDto]),
    __metadata("design:returntype", Promise)
], StationDashboardController.prototype, "getMeTransactions", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister le staff actif de ma station' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste paginée du staff actif station' }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: 'Contexte station indisponible pour YELY_ADMIN sur /me',
    }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Aucun contexte station trouvé' }),
    (0, swagger_1.ApiForbiddenResponse)({
        description: 'Accès réservé à STATION_OWNER, STATION_MANAGER ou YELY_ADMIN',
    }),
    (0, common_1.Get)('me/staff'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, pagination_query_dto_1.PaginationQueryDto]),
    __metadata("design:returntype", Promise)
], StationDashboardController.prototype, "getMeStaff", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister les chauffeurs récents de ma station' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste paginée des chauffeurs station' }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: 'Contexte station indisponible pour YELY_ADMIN sur /me',
    }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Aucun contexte station trouvé' }),
    (0, swagger_1.ApiForbiddenResponse)({
        description: 'Accès réservé à STATION_OWNER, STATION_MANAGER ou YELY_ADMIN',
    }),
    (0, common_1.Get)('me/drivers'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, pagination_query_dto_1.PaginationQueryDto]),
    __metadata("design:returntype", Promise)
], StationDashboardController.prototype, "getMeDrivers", null);
exports.StationDashboardController = StationDashboardController = __decorate([
    (0, swagger_1.ApiTags)('Station Dashboard'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('station-dashboard'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_OWNER, user_role_enum_1.UserRole.STATION_MANAGER, user_role_enum_1.UserRole.YELY_ADMIN),
    __metadata("design:paramtypes", [station_dashboard_service_1.StationDashboardService])
], StationDashboardController);
//# sourceMappingURL=station-dashboard.controller.js.map