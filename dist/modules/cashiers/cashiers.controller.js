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
exports.CashiersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const cashier_transactions_query_dto_1 = require("./dto/cashier-transactions-query.dto");
const cashiers_service_1 = require("./cashiers.service");
let CashiersController = class CashiersController {
    cashiersService;
    constructor(cashiersService) {
        this.cashiersService = cashiersService;
    }
    findMyTransactions(currentUser, query) {
        return this.cashiersService.findMyTransactions(currentUser.id, query);
    }
};
exports.CashiersController = CashiersController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister les transactions personnelles du CASHIER connecté' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste paginée des transactions du cashier' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Token JWT invalide ou absent' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé au rôle CASHIER' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.CASHIER),
    (0, common_1.Get)('me/transactions'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, cashier_transactions_query_dto_1.CashierTransactionsQueryDto]),
    __metadata("design:returntype", Promise)
], CashiersController.prototype, "findMyTransactions", null);
exports.CashiersController = CashiersController = __decorate([
    (0, swagger_1.ApiTags)('Cashiers'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('cashiers'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [cashiers_service_1.CashiersService])
], CashiersController);
//# sourceMappingURL=cashiers.controller.js.map