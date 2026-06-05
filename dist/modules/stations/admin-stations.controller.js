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
exports.AdminStationsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const admin_stations_query_dto_1 = require("./dto/admin-stations-query.dto");
const update_station_status_dto_1 = require("./dto/update-station-status.dto");
const stations_service_1 = require("./stations.service");
let AdminStationsController = class AdminStationsController {
    stationsService;
    constructor(stationsService) {
        this.stationsService = stationsService;
    }
    findAllAdminStations(query) {
        return this.stationsService.findAllAdminStations(query);
    }
    updateStationStatusByAdmin(stationId, dto) {
        return this.stationsService.updateStationStatusByAdmin(stationId, dto);
    }
};
exports.AdminStationsController = AdminStationsController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Lister toutes les stations (admin, route préférée)',
    }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste paginée des stations' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_stations_query_dto_1.AdminStationsQueryDto]),
    __metadata("design:returntype", Promise)
], AdminStationsController.prototype, "findAllAdminStations", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Mettre à jour le statut d’une station (admin, route préférée)',
    }),
    (0, swagger_1.ApiParam)({ name: 'stationId', description: 'Identifiant de la station', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Statut station mis à jour' }),
    (0, swagger_1.ApiBadRequestResponse)({ description: 'Payload invalide' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station introuvable' }),
    (0, common_1.Patch)(':stationId/status'),
    __param(0, (0, common_1.Param)('stationId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_station_status_dto_1.UpdateStationStatusDto]),
    __metadata("design:returntype", Promise)
], AdminStationsController.prototype, "updateStationStatusByAdmin", null);
exports.AdminStationsController = AdminStationsController = __decorate([
    (0, swagger_1.ApiTags)('Admin Stations'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('admin/stations'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à YELY_ADMIN' }),
    __metadata("design:paramtypes", [stations_service_1.StationsService])
], AdminStationsController);
//# sourceMappingURL=admin-stations.controller.js.map