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
exports.CashbackController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const create_cashback_entry_dto_1 = require("./dto/create-cashback-entry.dto");
const cashback_list_query_dto_1 = require("./dto/cashback-list-query.dto");
const cashback_service_1 = require("./cashback.service");
let CashbackController = class CashbackController {
    cashbackService;
    constructor(cashbackService) {
        this.cashbackService = cashbackService;
    }
    createEntry(dto) {
        return this.cashbackService.createFromTransaction(dto);
    }
    findAll(query) {
        return this.cashbackService.findAll(query);
    }
    findById(id) {
        return this.cashbackService.findById(id);
    }
    getDriverSummary(driverId) {
        return this.cashbackService.getDriverSummary(driverId);
    }
    getBrandSummary(stationBrandId) {
        return this.cashbackService.getBrandSummary(stationBrandId);
    }
    getStationSummary(stationId) {
        return this.cashbackService.getStationSummary(stationId);
    }
};
exports.CashbackController = CashbackController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Créer une entrée ledger cashback depuis une transaction' }),
    (0, swagger_1.ApiBody)({ type: create_cashback_entry_dto_1.CreateCashbackEntryDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Entrée cashback créée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Transaction introuvable' }),
    (0, swagger_1.ApiConflictResponse)({
        description: 'Entrée cashback déjà existante pour cette transaction',
    }),
    (0, common_1.Post)('entries'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_cashback_entry_dto_1.CreateCashbackEntryDto]),
    __metadata("design:returntype", Promise)
], CashbackController.prototype, "createEntry", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister les entrées cashback' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste des entrées cashback' }),
    (0, common_1.Get)('entries'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [cashback_list_query_dto_1.CashbackListQueryDto]),
    __metadata("design:returntype", Promise)
], CashbackController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir une entrée cashback par identifiant' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: "Identifiant de l'entrée cashback", format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Entrée cashback trouvée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Entrée cashback introuvable' }),
    (0, common_1.Get)('entries/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CashbackController.prototype, "findById", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Obtenir une synthèse cashback simple par chauffeur',
    }),
    (0, swagger_1.ApiParam)({ name: 'driverId', description: 'Identifiant du chauffeur', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Synthèse chauffeur retournée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Chauffeur introuvable' }),
    (0, common_1.Get)('drivers/:driverId/summary'),
    __param(0, (0, common_1.Param)('driverId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CashbackController.prototype, "getDriverSummary", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir une synthèse cashback simple par marque' }),
    (0, swagger_1.ApiParam)({
        name: 'stationBrandId',
        description: 'Identifiant de la marque station',
        format: 'uuid',
    }),
    (0, swagger_1.ApiOkResponse)({ description: 'Synthèse marque retournée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Marque introuvable' }),
    (0, common_1.Get)('brands/:stationBrandId/summary'),
    __param(0, (0, common_1.Param)('stationBrandId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CashbackController.prototype, "getBrandSummary", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir une synthèse cashback simple par station' }),
    (0, swagger_1.ApiParam)({ name: 'stationId', description: 'Identifiant de la station', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Synthèse station retournée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station introuvable' }),
    (0, common_1.Get)('stations/:stationId/summary'),
    __param(0, (0, common_1.Param)('stationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CashbackController.prototype, "getStationSummary", null);
exports.CashbackController = CashbackController = __decorate([
    (0, swagger_1.ApiTags)('Cashback'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('cashback'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Opération réservée à YELY_ADMIN' }),
    __metadata("design:paramtypes", [cashback_service_1.CashbackService])
], CashbackController);
//# sourceMappingURL=cashback.controller.js.map