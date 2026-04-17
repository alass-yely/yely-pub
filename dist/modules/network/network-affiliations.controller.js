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
exports.NetworkAffiliationsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const apply_affiliation_code_dto_1 = require("./dto/apply-affiliation-code.dto");
const apply_affiliation_result_dto_1 = require("./dto/apply-affiliation-result.dto");
const network_service_1 = require("./network.service");
let NetworkAffiliationsController = class NetworkAffiliationsController {
    networkService;
    constructor(networkService) {
        this.networkService = networkService;
    }
    applyAffiliationCode(currentUser, dto) {
        return this.networkService.applyAffiliationCode(currentUser, dto);
    }
};
exports.NetworkAffiliationsController = NetworkAffiliationsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: "Appliquer un code d'affiliation organization" }),
    (0, swagger_1.ApiBody)({ type: apply_affiliation_code_dto_1.ApplyAffiliationCodeDto }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Affiliation appliquée',
        type: apply_affiliation_result_dto_1.ApplyAffiliationResultDto,
    }),
    (0, common_1.Post)('affiliations/apply'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, apply_affiliation_code_dto_1.ApplyAffiliationCodeDto]),
    __metadata("design:returntype", Promise)
], NetworkAffiliationsController.prototype, "applyAffiliationCode", null);
exports.NetworkAffiliationsController = NetworkAffiliationsController = __decorate([
    (0, swagger_1.ApiTags)('Network'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('network'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.DRIVER),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé aux chauffeurs actifs' }),
    __metadata("design:paramtypes", [network_service_1.NetworkService])
], NetworkAffiliationsController);
//# sourceMappingURL=network-affiliations.controller.js.map