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
exports.DriversController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const drivers_service_1 = require("./drivers.service");
const driver_qr_lookup_response_dto_1 = require("./dto/driver-qr-lookup-response.dto");
const driver_qr_response_dto_1 = require("./dto/driver-qr-response.dto");
const driver_transactions_query_dto_1 = require("./dto/driver-transactions-query.dto");
const driver_affiliation_response_dto_1 = require("../network/dto/driver-affiliation-response.dto");
const driver_referral_bonus_summary_response_dto_1 = require("../network/dto/driver-referral-bonus-summary-response.dto");
let DriversController = class DriversController {
    driversService;
    constructor(driversService) {
        this.driversService = driversService;
    }
    getDashboard(currentUser) {
        return this.driversService.getDashboard(currentUser);
    }
    getMyTransactions(currentUser, query) {
        return this.driversService.getMyTransactions(currentUser, query);
    }
    getMyCashbackSummary(currentUser) {
        return this.driversService.getMyCashbackSummary(currentUser);
    }
    getMyQr(currentUser) {
        return this.driversService.getMyQr(currentUser);
    }
    rotateMyQrToken(currentUser) {
        return this.driversService.rotateMyQrToken(currentUser);
    }
    getMyAffiliation(currentUser) {
        return this.driversService.getMyAffiliation(currentUser);
    }
    getMyReferralSummary(currentUser) {
        return this.driversService.getMyReferralSummary(currentUser);
    }
    getMyReferralBonusSummary(currentUser) {
        return this.driversService.getMyReferralBonusSummary(currentUser);
    }
    resolveByQrToken(qrCodeToken) {
        return this.driversService.resolveByQrToken(qrCodeToken);
    }
};
exports.DriversController = DriversController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer le dashboard chauffeur' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Dashboard chauffeur retourné' }),
    (0, common_1.Get)('me/dashboard'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DriversController.prototype, "getDashboard", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer les transactions du chauffeur connecté' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Transactions chauffeur retournées' }),
    (0, common_1.Get)('me/transactions'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, driver_transactions_query_dto_1.DriverTransactionsQueryDto]),
    __metadata("design:returntype", Promise)
], DriversController.prototype, "getMyTransactions", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer le résumé cashback du chauffeur connecté' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Résumé cashback retourné' }),
    (0, common_1.Get)('me/cashback'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DriversController.prototype, "getMyCashbackSummary", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer le token QR du chauffeur connecté' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Token QR retourné', type: driver_qr_response_dto_1.DriverQrResponseDto }),
    (0, common_1.Get)('me/qr'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DriversController.prototype, "getMyQr", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Régénérer le token QR du chauffeur connecté' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Token QR régénéré', type: driver_qr_response_dto_1.DriverQrResponseDto }),
    (0, common_1.Post)('me/qr/rotate'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DriversController.prototype, "rotateMyQrToken", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: "Récupérer l'affiliation organization active du chauffeur connecté",
    }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Affiliation active retournée (ou null)',
        type: driver_affiliation_response_dto_1.DriverAffiliationResponseDto,
    }),
    (0, common_1.Get)('me/affiliation'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DriversController.prototype, "getMyAffiliation", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Récupérer le résumé referral du chauffeur connecté',
    }),
    (0, swagger_1.ApiOkResponse)({ description: 'Résumé referral retourné' }),
    (0, common_1.Get)('me/referrals/summary'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DriversController.prototype, "getMyReferralSummary", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Récupérer le résumé bonus referral du chauffeur connecté',
    }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Résumé bonus referral retourné',
        type: driver_referral_bonus_summary_response_dto_1.DriverReferralBonusSummaryResponseDto,
    }),
    (0, common_1.Get)('me/referrals/bonus-summary'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DriversController.prototype, "getMyReferralBonusSummary", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Résoudre un chauffeur à partir de son token QR' }),
    (0, swagger_1.ApiParam)({
        name: 'qrCodeToken',
        description: 'Token QR chauffeur à résoudre',
        example: 'DRVQR-1712600000000-AB12CD34',
    }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Chauffeur résolu via token QR',
        type: driver_qr_lookup_response_dto_1.DriverQrLookupResponseDto,
    }),
    (0, swagger_1.ApiForbiddenResponse)({
        description: 'Opération réservée à CASHIER, STATION_MANAGER ou YELY_ADMIN',
    }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.CASHIER, user_role_enum_1.UserRole.STATION_MANAGER, user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.Get)('resolve-by-qr/:qrCodeToken'),
    __param(0, (0, common_1.Param)('qrCodeToken')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], DriversController.prototype, "resolveByQrToken", null);
exports.DriversController = DriversController = __decorate([
    (0, swagger_1.ApiTags)('Drivers'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('drivers'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.DRIVER),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé aux chauffeurs actifs' }),
    __metadata("design:paramtypes", [drivers_service_1.DriversService])
], DriversController);
//# sourceMappingURL=drivers.controller.js.map