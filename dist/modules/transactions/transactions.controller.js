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
exports.TransactionsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const create_transaction_dto_1 = require("./dto/create-transaction.dto");
const transaction_list_query_dto_1 = require("./dto/transaction-list-query.dto");
const transactions_service_1 = require("./transactions.service");
let TransactionsController = class TransactionsController {
    transactionsService;
    constructor(transactionsService) {
        this.transactionsService = transactionsService;
    }
    create(dto, user) {
        return this.transactionsService.create(dto, user);
    }
    findAll(query) {
        return this.transactionsService.findAll(query);
    }
    findById(id) {
        return this.transactionsService.findById(id);
    }
};
exports.TransactionsController = TransactionsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Créer une transaction carburant' }),
    (0, swagger_1.ApiBody)({ type: create_transaction_dto_1.CreateTransactionDto }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Transaction créée et confirmée. Pour CASHIER, station/pump/workSession sont dérivés de la session OPEN.',
    }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Driver, station ou organisation introuvable' }),
    (0, swagger_1.ApiForbiddenResponse)({
        description: 'Opération réservée à CASHIER ou STATION_MANAGER',
    }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.CASHIER, user_role_enum_1.UserRole.STATION_MANAGER),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_transaction_dto_1.CreateTransactionDto, Object]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister les transactions' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste des transactions' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Opération réservée à YELY_ADMIN' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [transaction_list_query_dto_1.TransactionListQueryDto]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir une transaction par identifiant' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant de la transaction', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Transaction trouvée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Transaction introuvable' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Opération réservée à YELY_ADMIN' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TransactionsController.prototype, "findById", null);
exports.TransactionsController = TransactionsController = __decorate([
    (0, swagger_1.ApiTags)('Transactions'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('transactions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard),
    __metadata("design:paramtypes", [transactions_service_1.TransactionsService])
], TransactionsController);
//# sourceMappingURL=transactions.controller.js.map