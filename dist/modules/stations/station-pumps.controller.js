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
exports.StationPumpsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const create_pump_dto_1 = require("./dto/create-pump.dto");
const pumps_query_dto_1 = require("./dto/pumps-query.dto");
const update_pump_dto_1 = require("./dto/update-pump.dto");
const update_pump_status_dto_1 = require("./dto/update-pump-status.dto");
const station_pumps_service_1 = require("./station-pumps.service");
let StationPumpsController = class StationPumpsController {
    stationPumpsService;
    constructor(stationPumpsService) {
        this.stationPumpsService = stationPumpsService;
    }
    createPump(currentUser, stationId, dto) {
        return this.stationPumpsService.createPump(currentUser, stationId, dto);
    }
    findPumps(currentUser, stationId, query) {
        return this.stationPumpsService.findPumps(currentUser, stationId, query);
    }
    findPumpById(currentUser, stationId, pumpId) {
        return this.stationPumpsService.findPumpById(currentUser, stationId, pumpId);
    }
    updatePump(currentUser, stationId, pumpId, dto) {
        return this.stationPumpsService.updatePump(currentUser, stationId, pumpId, dto);
    }
    updatePumpStatus(currentUser, stationId, pumpId, dto) {
        return this.stationPumpsService.updatePumpStatus(currentUser, stationId, pumpId, dto);
    }
};
exports.StationPumpsController = StationPumpsController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Créer une pompe (owner ou manager actif de la station) - pumpCode normalisé automatiquement, aucune suppression physique en production',
    }),
    (0, swagger_1.ApiParam)({ name: 'stationId', format: 'uuid' }),
    (0, swagger_1.ApiCreatedResponse)({ description: 'Pompe créée' }),
    (0, swagger_1.ApiBadRequestResponse)({ description: 'Payload invalide' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à STATION_OWNER/STATION_MANAGER' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station introuvable dans le scope utilisateur' }),
    (0, swagger_1.ApiConflictResponse)({ description: 'Pump code déjà utilisé dans la station' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_OWNER, user_role_enum_1.UserRole.STATION_MANAGER),
    (0, common_1.Post)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('stationId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, create_pump_dto_1.CreatePumpDto]),
    __metadata("design:returntype", Promise)
], StationPumpsController.prototype, "createPump", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Lister les pompes de la station. CASHIER assigné actif: uniquement les pompes actives (includeInactive ignoré).',
    }),
    (0, swagger_1.ApiParam)({ name: 'stationId', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste paginée des pompes' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiForbiddenResponse)({
        description: 'Accès réservé à STATION_OWNER/STATION_MANAGER/CASHIER (CASHIER assigné actif uniquement)',
    }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station introuvable dans le scope utilisateur' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_OWNER, user_role_enum_1.UserRole.STATION_MANAGER, user_role_enum_1.UserRole.CASHIER),
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('stationId')),
    __param(2, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, pumps_query_dto_1.PumpsQueryDto]),
    __metadata("design:returntype", Promise)
], StationPumpsController.prototype, "findPumps", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir le détail d’une pompe' }),
    (0, swagger_1.ApiParam)({ name: 'stationId', format: 'uuid' }),
    (0, swagger_1.ApiParam)({ name: 'pumpId', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Pompe trouvée' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à STATION_OWNER/STATION_MANAGER' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station ou pompe introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_OWNER, user_role_enum_1.UserRole.STATION_MANAGER),
    (0, common_1.Get)(':pumpId'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('stationId')),
    __param(2, (0, common_1.Param)('pumpId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], StationPumpsController.prototype, "findPumpById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Modifier une pompe (label, pumpCode, fuelType)' }),
    (0, swagger_1.ApiParam)({ name: 'stationId', format: 'uuid' }),
    (0, swagger_1.ApiParam)({ name: 'pumpId', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Pompe mise à jour' }),
    (0, swagger_1.ApiBadRequestResponse)({ description: 'Payload invalide' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à STATION_OWNER/STATION_MANAGER' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station ou pompe introuvable' }),
    (0, swagger_1.ApiConflictResponse)({ description: 'Pump code déjà utilisé dans la station' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_OWNER, user_role_enum_1.UserRole.STATION_MANAGER),
    (0, common_1.Patch)(':pumpId'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('stationId')),
    __param(2, (0, common_1.Param)('pumpId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, update_pump_dto_1.UpdatePumpDto]),
    __metadata("design:returntype", Promise)
], StationPumpsController.prototype, "updatePump", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Activer/désactiver une pompe (soft status, pas de suppression physique)',
    }),
    (0, swagger_1.ApiParam)({ name: 'stationId', format: 'uuid' }),
    (0, swagger_1.ApiParam)({ name: 'pumpId', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Statut pompe mis à jour' }),
    (0, swagger_1.ApiBadRequestResponse)({ description: 'Payload invalide' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à STATION_OWNER/STATION_MANAGER' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station ou pompe introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_OWNER, user_role_enum_1.UserRole.STATION_MANAGER),
    (0, common_1.Patch)(':pumpId/status'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('stationId')),
    __param(2, (0, common_1.Param)('pumpId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, update_pump_status_dto_1.UpdatePumpStatusDto]),
    __metadata("design:returntype", Promise)
], StationPumpsController.prototype, "updatePumpStatus", null);
exports.StationPumpsController = StationPumpsController = __decorate([
    (0, swagger_1.ApiTags)('Station Pumps'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('stations/me/:stationId/pumps'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [station_pumps_service_1.StationPumpsService])
], StationPumpsController);
//# sourceMappingURL=station-pumps.controller.js.map