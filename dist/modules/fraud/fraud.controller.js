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
exports.FraudController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const create_fraud_alert_dto_1 = require("./dto/create-fraud-alert.dto");
const fraud_alerts_query_dto_1 = require("./dto/fraud-alerts-query.dto");
const resolve_fraud_alert_dto_1 = require("./dto/resolve-fraud-alert.dto");
const fraud_service_1 = require("./fraud.service");
let FraudController = class FraudController {
    fraudService;
    constructor(fraudService) {
        this.fraudService = fraudService;
    }
    createFromTransaction(dto) {
        return this.fraudService.createFromTransaction(dto);
    }
    findAll(query) {
        return this.fraudService.findAll(query);
    }
    findById(id) {
        return this.fraudService.findById(id);
    }
    resolveAlert(id, dto) {
        return this.fraudService.resolveAlert(id, dto);
    }
};
exports.FraudController = FraudController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Créer des alertes fraude simples depuis une transaction',
    }),
    (0, swagger_1.ApiBody)({ type: create_fraud_alert_dto_1.CreateFraudAlertDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Alertes fraude créées (ou liste vide)' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Transaction introuvable' }),
    (0, common_1.Post)('alerts'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_fraud_alert_dto_1.CreateFraudAlertDto]),
    __metadata("design:returntype", Promise)
], FraudController.prototype, "createFromTransaction", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister les alertes fraude' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste des alertes fraude' }),
    (0, common_1.Get)('alerts'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [fraud_alerts_query_dto_1.FraudAlertsQueryDto]),
    __metadata("design:returntype", Promise)
], FraudController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir une alerte fraude par identifiant' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: "Identifiant de l'alerte fraude", format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Alerte fraude trouvée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Alerte fraude introuvable' }),
    (0, common_1.Get)('alerts/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FraudController.prototype, "findById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Résoudre une alerte fraude' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: "Identifiant de l'alerte fraude", format: 'uuid' }),
    (0, swagger_1.ApiBody)({ type: resolve_fraud_alert_dto_1.ResolveFraudAlertDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Alerte fraude résolue' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Alerte fraude introuvable' }),
    (0, common_1.Patch)('alerts/:id/resolve'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, resolve_fraud_alert_dto_1.ResolveFraudAlertDto]),
    __metadata("design:returntype", Promise)
], FraudController.prototype, "resolveAlert", null);
exports.FraudController = FraudController = __decorate([
    (0, swagger_1.ApiTags)('Fraud'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('fraud'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à YELY_ADMIN' }),
    __metadata("design:paramtypes", [fraud_service_1.FraudService])
], FraudController);
//# sourceMappingURL=fraud.controller.js.map