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
exports.StationCashiersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const create_station_cashier_dto_1 = require("./dto/create-station-cashier.dto");
const station_cashiers_query_dto_1 = require("./dto/station-cashiers-query.dto");
const update_station_cashier_assignment_status_dto_1 = require("./dto/update-station-cashier-assignment-status.dto");
const station_cashiers_service_1 = require("./station-cashiers.service");
let StationCashiersController = class StationCashiersController {
    stationCashiersService;
    constructor(stationCashiersService) {
        this.stationCashiersService = stationCashiersService;
    }
    createStationCashier(currentUser, stationId, dto) {
        return this.stationCashiersService.createStationCashier(currentUser, stationId, dto);
    }
    findStationCashiers(currentUser, stationId, query) {
        return this.stationCashiersService.findStationCashiers(currentUser, stationId, query);
    }
    updateStationCashierAssignmentStatus(currentUser, stationId, assignmentId, dto) {
        return this.stationCashiersService.updateStationCashierAssignmentStatus(currentUser, stationId, assignmentId, dto);
    }
};
exports.StationCashiersController = StationCashiersController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Créer un CASHIER (pompiste terrain) pour la station' }),
    (0, swagger_1.ApiParam)({ name: 'stationId', format: 'uuid' }),
    (0, swagger_1.ApiCreatedResponse)({ description: 'CASHIER créé et assigné' }),
    (0, swagger_1.ApiBadRequestResponse)({ description: 'Payload invalide' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé owner/manager' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station hors scope' }),
    (0, swagger_1.ApiConflictResponse)({ description: 'Téléphone déjà utilisé' }),
    (0, common_1.Post)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('stationId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, create_station_cashier_dto_1.CreateStationCashierDto]),
    __metadata("design:returntype", Promise)
], StationCashiersController.prototype, "createStationCashier", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister les CASHIER d’une station' }),
    (0, swagger_1.ApiParam)({ name: 'stationId', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste paginée des CASHIER' }),
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('stationId')),
    __param(2, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, station_cashiers_query_dto_1.StationCashiersQueryDto]),
    __metadata("design:returntype", Promise)
], StationCashiersController.prototype, "findStationCashiers", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Activer/désactiver une assignation CASHIER' }),
    (0, swagger_1.ApiParam)({ name: 'stationId', format: 'uuid' }),
    (0, swagger_1.ApiParam)({ name: 'assignmentId', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Assignation CASHIER mise à jour' }),
    (0, common_1.Patch)(':assignmentId/status'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('stationId')),
    __param(2, (0, common_1.Param)('assignmentId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, update_station_cashier_assignment_status_dto_1.UpdateStationCashierAssignmentStatusDto]),
    __metadata("design:returntype", Promise)
], StationCashiersController.prototype, "updateStationCashierAssignmentStatus", null);
exports.StationCashiersController = StationCashiersController = __decorate([
    (0, swagger_1.ApiTags)('Station Cashiers'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('stations/me/:stationId/cashiers'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_OWNER, user_role_enum_1.UserRole.STATION_MANAGER),
    __metadata("design:paramtypes", [station_cashiers_service_1.StationCashiersService])
], StationCashiersController);
//# sourceMappingURL=station-cashiers.controller.js.map