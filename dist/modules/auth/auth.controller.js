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
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const login_dto_1 = require("./dto/login.dto");
const auth_register_organization_owner_response_dto_1 = require("./dto/auth-register-organization-owner-response.dto");
const auth_login_response_dto_1 = require("./dto/auth-login-response.dto");
const auth_tokens_response_dto_1 = require("./dto/auth-tokens-response.dto");
const register_driver_dto_1 = require("./dto/register-driver.dto");
const register_organization_owner_dto_1 = require("./dto/register-organization-owner.dto");
const refresh_token_dto_1 = require("./dto/refresh-token.dto");
const station_cashier_login_dto_1 = require("./dto/station-cashier-login.dto");
const auth_service_1 = require("./auth.service");
let AuthController = class AuthController {
    authService;
    constructor(authService) {
        this.authService = authService;
    }
    login(loginDto) {
        return this.authService.login(loginDto);
    }
    stationCashierLogin(dto) {
        return this.authService.loginStationCashier(dto);
    }
    registerDriver(registerDto) {
        return this.authService.registerDriver(registerDto);
    }
    registerOrganizationOwner(registerDto) {
        return this.authService.registerOrganizationOwner(registerDto);
    }
    refresh(refreshTokenDto) {
        return this.authService.refreshToken(refreshTokenDto);
    }
    me(user) {
        return user;
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Connexion avec téléphone et PIN' }),
    (0, swagger_1.ApiBody)({ type: login_dto_1.LoginDto }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Connexion réussie',
        type: auth_login_response_dto_1.AuthLoginResponseDto,
    }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Identifiants invalides' }),
    (0, common_1.Post)('login'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [login_dto_1.LoginDto]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "login", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: 'Connexion pompiste CASHIER via stationCode + phone + PIN',
    }),
    (0, swagger_1.ApiBody)({ type: station_cashier_login_dto_1.StationCashierLoginDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Connexion pompiste réussie' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Invalid station code, phone or PIN' }),
    (0, common_1.Post)('station/cashier/login'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [station_cashier_login_dto_1.StationCashierLoginDto]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "stationCashierLogin", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: "Inscription autonome d'un chauffeur DRIVER" }),
    (0, swagger_1.ApiBody)({ type: register_driver_dto_1.RegisterDriverDto }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Inscription DRIVER réussie',
        type: auth_login_response_dto_1.AuthLoginResponseDto,
    }),
    (0, common_1.Post)('drivers/register'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [register_driver_dto_1.RegisterDriverDto]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "registerDriver", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: "Inscription autonome d'un propriétaire d'organisation ORG_OWNER",
    }),
    (0, swagger_1.ApiBody)({ type: register_organization_owner_dto_1.RegisterOrganizationOwnerDto }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Inscription ORG_OWNER réussie',
        type: auth_register_organization_owner_response_dto_1.AuthRegisterOrganizationOwnerResponseDto,
    }),
    (0, swagger_1.ApiConflictResponse)({
        description: 'Téléphone ou RCCM déjà utilisé',
    }),
    (0, swagger_1.ApiBadRequestResponse)({ description: "Données d'inscription invalides" }),
    (0, common_1.Post)('organizations/register'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [register_organization_owner_dto_1.RegisterOrganizationOwnerDto]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "registerOrganizationOwner", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: "Rafraîchir les jetons d'authentification" }),
    (0, swagger_1.ApiBody)({ type: refresh_token_dto_1.RefreshTokenDto }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Jetons rafraîchis',
        type: auth_tokens_response_dto_1.AuthTokensResponseDto,
    }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Refresh token invalide' }),
    (0, common_1.Post)('refresh'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [refresh_token_dto_1.RefreshTokenDto]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "refresh", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: "Récupérer l'utilisateur courant depuis le token" }),
    (0, swagger_1.ApiOkResponse)({ description: 'Utilisateur courant récupéré depuis le JWT' }),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: "Token d'accès manquant ou invalide" }),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard),
    (0, common_1.Get)('me'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Object)
], AuthController.prototype, "me", null);
exports.AuthController = AuthController = __decorate([
    (0, swagger_1.ApiTags)('Auth'),
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map