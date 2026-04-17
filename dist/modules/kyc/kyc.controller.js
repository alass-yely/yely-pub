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
exports.KycController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const create_kyc_record_dto_1 = require("./dto/create-kyc-record.dto");
const kyc_records_query_dto_1 = require("./dto/kyc-records-query.dto");
const review_kyc_record_dto_1 = require("./dto/review-kyc-record.dto");
const kyc_service_1 = require("./kyc.service");
let KycController = class KycController {
    kycService;
    constructor(kycService) {
        this.kycService = kycService;
    }
    findAll(query) {
        return this.kycService.findAll(query);
    }
    findById(id) {
        return this.kycService.findById(id);
    }
    create(dto) {
        return this.kycService.create(dto);
    }
    review(id, dto) {
        return this.kycService.review(id, dto);
    }
};
exports.KycController = KycController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister les KYC records' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste des KYC records' }),
    (0, common_1.Get)('records'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [kyc_records_query_dto_1.KycRecordsQueryDto]),
    __metadata("design:returntype", Promise)
], KycController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir un KYC record par identifiant' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant du KYC record', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'KYC record trouvé' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'KYC record introuvable' }),
    (0, common_1.Get)('records/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], KycController.prototype, "findById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Créer un KYC record en attente' }),
    (0, swagger_1.ApiBody)({ type: create_kyc_record_dto_1.CreateKycRecordDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'KYC record créé' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Station ou organization introuvable' }),
    (0, common_1.Post)('records'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_kyc_record_dto_1.CreateKycRecordDto]),
    __metadata("design:returntype", Promise)
], KycController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Revoir un KYC record (APPROVED ou REJECTED)' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant du KYC record', format: 'uuid' }),
    (0, swagger_1.ApiBody)({ type: review_kyc_record_dto_1.ReviewKycRecordDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'KYC record revu' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'KYC record ou cible introuvable' }),
    (0, common_1.Patch)('records/:id/review'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, review_kyc_record_dto_1.ReviewKycRecordDto]),
    __metadata("design:returntype", Promise)
], KycController.prototype, "review", null);
exports.KycController = KycController = __decorate([
    (0, swagger_1.ApiTags)('KYC'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('kyc'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à YELY_ADMIN' }),
    __metadata("design:paramtypes", [kyc_service_1.KycService])
], KycController);
//# sourceMappingURL=kyc.controller.js.map