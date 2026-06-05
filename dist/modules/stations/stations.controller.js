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
exports.StationsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const list_query_dto_1 = require("../../common/dto/list-query.dto");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const station_scope_guard_1 = require("../../common/guards/station-scope.guard");
const create_station_dto_1 = require("./dto/create-station.dto");
const create_my_station_dto_1 = require("./dto/create-my-station.dto");
const my_stations_query_dto_1 = require("./dto/my-stations-query.dto");
const update_my_station_dto_1 = require("./dto/update-my-station.dto");
const update_station_dto_1 = require("./dto/update-station.dto");
const stations_service_1 = require("./stations.service");
let StationsController = class StationsController {
    stationsService;
    constructor(stationsService) {
        this.stationsService = stationsService;
    }
    createMyStation(currentUser, dto) {
        return this.stationsService.createMyStation(currentUser.id, dto);
    }
    findMyStations(currentUser, query) {
        return this.stationsService.findMyStations(currentUser.id, query);
    }
    findMyStationById(currentUser, stationId) {
        return this.stationsService.findMyStationById(currentUser.id, stationId);
    }
    updateMyStation(currentUser, stationId, dto) {
        return this.stationsService.updateMyStation(currentUser.id, stationId, dto);
    }
    findAll(query) {
        return this.stationsService.findAll(query);
    }
    findById(id) {
        return this.stationsService.findById(id);
    }
    getDashboard(id) {
        return this.stationsService.getDashboard(id);
    }
    getTodayTransactions(id) {
        return this.stationsService.getTodayTransactions(id);
    }
    getTransactions(id) {
        return this.stationsService.getTransactions(id);
    }
    create(dto) {
        return this.stationsService.create(dto);
    }
    update(id, dto) {
        return this.stationsService.update(id, dto);
    }
    activate(id) {
        return this.stationsService.activate(id);
    }
    suspend(id) {
        return this.stationsService.suspend(id);
    }
};
exports.StationsController = StationsController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Créer une station pour le owner connecté (stationCode auto-généré)',
    }),
    (0, swagger_1.ApiBody)({ type: create_my_station_dto_1.CreateMyStationDto }),
    (0, swagger_1.ApiCreatedResponse)({ description: 'Station créée' }),
    (0, swagger_1.ApiBadRequestResponse)({ description: 'Payload invalide' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à STATION_OWNER' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station brand introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_OWNER),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Post)('me'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_my_station_dto_1.CreateMyStationDto]),
    __metadata("design:returntype", Promise)
], StationsController.prototype, "createMyStation", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister les stations du owner connecté' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste paginée des stations owner' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à STATION_OWNER' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_OWNER),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Get)('me'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, my_stations_query_dto_1.MyStationsQueryDto]),
    __metadata("design:returntype", Promise)
], StationsController.prototype, "findMyStations", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir le détail d’une station du owner connecté' }),
    (0, swagger_1.ApiParam)({ name: 'stationId', description: 'Identifiant de la station', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Station trouvée' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à STATION_OWNER' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_OWNER),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Get)('me/:stationId'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('stationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], StationsController.prototype, "findMyStationById", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Mettre à jour une station du owner connecté (stationCode, ownerId et status non modifiables)',
    }),
    (0, swagger_1.ApiParam)({ name: 'stationId', description: 'Identifiant de la station', format: 'uuid' }),
    (0, swagger_1.ApiBody)({ type: update_my_station_dto_1.UpdateMyStationDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Station mise à jour' }),
    (0, swagger_1.ApiBadRequestResponse)({ description: 'Payload invalide' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à STATION_OWNER' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station ou brand introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_OWNER),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Patch)('me/:stationId'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('stationId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, update_my_station_dto_1.UpdateMyStationDto]),
    __metadata("design:returntype", Promise)
], StationsController.prototype, "updateMyStation", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Lister les stations (legacy admin route, préférer GET /admin/stations)',
    }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste des stations' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Opération réservée à YELY_ADMIN' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [list_query_dto_1.ListQueryDto]),
    __metadata("design:returntype", Promise)
], StationsController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir une station par identifiant' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant de la station', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Station trouvée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station introuvable' }),
    (0, swagger_1.ApiForbiddenResponse)({
        description: 'Opération réservée à STATION_MANAGER, STATION_OWNER ou YELY_ADMIN',
    }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_MANAGER, user_role_enum_1.UserRole.STATION_OWNER, user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard, station_scope_guard_1.StationScopeGuard),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StationsController.prototype, "findById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir le dashboard opérationnel d’une station' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant de la station', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Dashboard station retourné' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station introuvable' }),
    (0, swagger_1.ApiForbiddenResponse)({
        description: 'Opération réservée à STATION_MANAGER, STATION_OWNER ou YELY_ADMIN',
    }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_MANAGER, user_role_enum_1.UserRole.STATION_OWNER, user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard, station_scope_guard_1.StationScopeGuard),
    (0, common_1.Get)(':id/dashboard'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StationsController.prototype, "getDashboard", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Obtenir les transactions confirmées du jour pour une station',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant de la station', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Transactions du jour retournées' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station introuvable' }),
    (0, swagger_1.ApiForbiddenResponse)({
        description: 'Opération réservée à STATION_MANAGER, STATION_OWNER ou YELY_ADMIN',
    }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_MANAGER, user_role_enum_1.UserRole.STATION_OWNER, user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard, station_scope_guard_1.StationScopeGuard),
    (0, common_1.Get)(':id/transactions/today'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StationsController.prototype, "getTodayTransactions", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Obtenir l’historique simple des transactions confirmées d’une station',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant de la station', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Historique station retourné' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station introuvable' }),
    (0, swagger_1.ApiForbiddenResponse)({
        description: 'Opération réservée à STATION_MANAGER, STATION_OWNER ou YELY_ADMIN',
    }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_MANAGER, user_role_enum_1.UserRole.STATION_OWNER, user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard, station_scope_guard_1.StationScopeGuard),
    (0, common_1.Get)(':id/transactions'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StationsController.prototype, "getTransactions", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Créer une station' }),
    (0, swagger_1.ApiBody)({ type: create_station_dto_1.CreateStationDto }),
    (0, swagger_1.ApiCreatedResponse)({ description: 'Station créée' }),
    (0, swagger_1.ApiConflictResponse)({ description: 'Code station déjà existant' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Brand ou owner introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_station_dto_1.CreateStationDto]),
    __metadata("design:returntype", Promise)
], StationsController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Mettre à jour une station' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant de la station', format: 'uuid' }),
    (0, swagger_1.ApiBody)({ type: update_station_dto_1.UpdateStationDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Station mise à jour' }),
    (0, swagger_1.ApiConflictResponse)({ description: 'Code station déjà existant' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station, brand ou owner introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_station_dto_1.UpdateStationDto]),
    __metadata("design:returntype", Promise)
], StationsController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Activer une station' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant de la station', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Station activée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Patch)(':id/activate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StationsController.prototype, "activate", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Suspendre une station' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant de la station', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Station suspendue' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Patch)(':id/suspend'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StationsController.prototype, "suspend", null);
exports.StationsController = StationsController = __decorate([
    (0, swagger_1.ApiTags)('Stations'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('stations'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard),
    __metadata("design:paramtypes", [stations_service_1.StationsService])
], StationsController);
//# sourceMappingURL=stations.controller.js.map