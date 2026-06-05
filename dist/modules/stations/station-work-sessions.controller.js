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
exports.StationWorkSessionsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const start_station_work_session_dto_1 = require("./dto/start-station-work-session.dto");
const station_work_sessions_service_1 = require("./station-work-sessions.service");
let StationWorkSessionsController = class StationWorkSessionsController {
    stationWorkSessionsService;
    constructor(stationWorkSessionsService) {
        this.stationWorkSessionsService = stationWorkSessionsService;
    }
    startWorkSession(currentUser, dto) {
        return this.stationWorkSessionsService.startWorkSession(currentUser, dto);
    }
    getCurrentWorkSession(currentUser) {
        return this.stationWorkSessionsService.getCurrentWorkSession(currentUser);
    }
    closeWorkSession(currentUser, sessionId) {
        return this.stationWorkSessionsService.closeWorkSession(currentUser, sessionId);
    }
};
exports.StationWorkSessionsController = StationWorkSessionsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Démarrer une session de travail CASHIER' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Session ouverte' }),
    (0, swagger_1.ApiBadRequestResponse)({ description: 'Payload invalide' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiConflictResponse)({
        description: 'Cashier already has an open work session / Pump already has an open work session',
    }),
    (0, common_1.Post)('start'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, start_station_work_session_dto_1.StartStationWorkSessionDto]),
    __metadata("design:returntype", Promise)
], StationWorkSessionsController.prototype, "startWorkSession", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Récupérer la session OPEN courante du CASHIER (session + mustSelectPump)',
    }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Retourne { session, mustSelectPump }. Si session stale (>18h), isStale=true sans fermeture automatique.',
    }),
    (0, common_1.Get)('current'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StationWorkSessionsController.prototype, "getCurrentWorkSession", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Fermer manuellement une session de travail CASHIER',
    }),
    (0, swagger_1.ApiOkResponse)({ description: 'Session fermée' }),
    (0, swagger_1.ApiConflictResponse)({ description: 'Work session is not open' }),
    (0, common_1.Post)(':sessionId/close'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], StationWorkSessionsController.prototype, "closeWorkSession", null);
exports.StationWorkSessionsController = StationWorkSessionsController = __decorate([
    (0, swagger_1.ApiTags)('Station Work Sessions'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('stations/me/work-sessions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.CASHIER),
    __metadata("design:paramtypes", [station_work_sessions_service_1.StationWorkSessionsService])
], StationWorkSessionsController);
//# sourceMappingURL=station-work-sessions.controller.js.map