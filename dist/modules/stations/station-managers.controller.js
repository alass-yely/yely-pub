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
exports.StationManagersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const create_station_manager_dto_1 = require("./dto/create-station-manager.dto");
const station_managers_query_dto_1 = require("./dto/station-managers-query.dto");
const update_station_manager_assignment_status_dto_1 = require("./dto/update-station-manager-assignment-status.dto");
const station_managers_service_1 = require("./station-managers.service");
let StationManagersController = class StationManagersController {
    stationManagersService;
    constructor(stationManagersService) {
        this.stationManagersService = stationManagersService;
    }
    createStationManager(currentUser, stationId, dto) {
        return this.stationManagersService.createStationManager(currentUser.id, stationId, dto);
    }
    findStationManagers(currentUser, stationId, query) {
        return this.stationManagersService.findStationManagers(currentUser.id, stationId, query);
    }
    updateStationManagerAssignmentStatus(currentUser, stationId, assignmentId, dto) {
        return this.stationManagersService.updateStationManagerAssignmentStatus(currentUser.id, stationId, assignmentId, dto);
    }
};
exports.StationManagersController = StationManagersController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Créer un STATION_MANAGER pour une station owner' }),
    (0, swagger_1.ApiParam)({ name: 'stationId', format: 'uuid' }),
    (0, swagger_1.ApiCreatedResponse)({ description: 'Manager créé et assigné à la station' }),
    (0, swagger_1.ApiBadRequestResponse)({ description: 'Payload invalide' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à STATION_OWNER' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station introuvable dans le scope owner' }),
    (0, swagger_1.ApiConflictResponse)({ description: 'Téléphone déjà utilisé' }),
    (0, common_1.Post)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('stationId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, create_station_manager_dto_1.CreateStationManagerDto]),
    __metadata("design:returntype", void 0)
], StationManagersController.prototype, "createStationManager", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister les STATION_MANAGER actifs d’une station owner' }),
    (0, swagger_1.ApiParam)({ name: 'stationId', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste paginée des managers actifs' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à STATION_OWNER' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station introuvable dans le scope owner' }),
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('stationId')),
    __param(2, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, station_managers_query_dto_1.StationManagersQueryDto]),
    __metadata("design:returntype", Promise)
], StationManagersController.prototype, "findStationManagers", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Activer/désactiver une assignation manager de station owner' }),
    (0, swagger_1.ApiParam)({ name: 'stationId', format: 'uuid' }),
    (0, swagger_1.ApiParam)({ name: 'assignmentId', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Statut d’assignation manager mis à jour' }),
    (0, swagger_1.ApiBadRequestResponse)({ description: 'Payload invalide' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à STATION_OWNER' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station/assignation introuvable dans le scope owner' }),
    (0, common_1.Patch)(':assignmentId/status'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('stationId')),
    __param(2, (0, common_1.Param)('assignmentId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, update_station_manager_assignment_status_dto_1.UpdateStationManagerAssignmentStatusDto]),
    __metadata("design:returntype", void 0)
], StationManagersController.prototype, "updateStationManagerAssignmentStatus", null);
exports.StationManagersController = StationManagersController = __decorate([
    (0, swagger_1.ApiTags)('Station Managers'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('stations/me/:stationId/managers'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_OWNER),
    __metadata("design:paramtypes", [station_managers_service_1.StationManagersService])
], StationManagersController);
//# sourceMappingURL=station-managers.controller.js.map