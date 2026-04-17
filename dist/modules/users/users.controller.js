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
exports.UsersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const activate_user_dto_1 = require("./dto/activate-user.dto");
const suspend_user_dto_1 = require("./dto/suspend-user.dto");
const users_service_1 = require("./users.service");
let UsersController = class UsersController {
    usersService;
    constructor(usersService) {
        this.usersService = usersService;
    }
    me(user) {
        return this.usersService.getCurrentProfile(user.id);
    }
    activate(id, dto, currentUser) {
        return this.usersService.activateUser(id, dto, currentUser.id);
    }
    suspend(id, dto, currentUser) {
        return this.usersService.suspendUser(id, dto, currentUser.id);
    }
};
exports.UsersController = UsersController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: "Récupérer le profil de l'utilisateur courant" }),
    (0, swagger_1.ApiOkResponse)({ description: 'Profil utilisateur retourné' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Utilisateur introuvable' }),
    (0, common_1.Get)('me'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "me", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Activer un compte utilisateur (endpoint foundation)',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: "Identifiant de l'utilisateur", format: 'uuid' }),
    (0, swagger_1.ApiBody)({ type: activate_user_dto_1.ActivateUserDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Compte utilisateur activé' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Utilisateur introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Patch)(':id/activate'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, activate_user_dto_1.ActivateUserDto, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "activate", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Suspendre un compte utilisateur (endpoint foundation)',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: "Identifiant de l'utilisateur", format: 'uuid' }),
    (0, swagger_1.ApiBody)({ type: suspend_user_dto_1.SuspendUserDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Compte utilisateur suspendu' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Utilisateur introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Patch)(':id/suspend'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, suspend_user_dto_1.SuspendUserDto, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "suspend", null);
exports.UsersController = UsersController = __decorate([
    (0, swagger_1.ApiTags)('Users'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('users'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard),
    __metadata("design:paramtypes", [users_service_1.UsersService])
], UsersController);
//# sourceMappingURL=users.controller.js.map