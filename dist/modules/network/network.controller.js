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
exports.NetworkController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const create_network_link_dto_1 = require("./dto/create-network-link.dto");
const list_network_links_query_dto_1 = require("./dto/list-network-links-query.dto");
const update_network_link_status_dto_1 = require("./dto/update-network-link-status.dto");
const network_service_1 = require("./network.service");
let NetworkController = class NetworkController {
    networkService;
    constructor(networkService) {
        this.networkService = networkService;
    }
    findAll(query) {
        return this.networkService.findAll(query);
    }
    findById(id) {
        return this.networkService.findById(id);
    }
    create(dto) {
        return this.networkService.create(dto);
    }
    updateStatus(id, dto) {
        return this.networkService.updateStatus(id, dto);
    }
    activate(id) {
        return this.networkService.activate(id);
    }
    reject(id) {
        return this.networkService.reject(id);
    }
};
exports.NetworkController = NetworkController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister les liens réseau' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste des liens réseau' }),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [list_network_links_query_dto_1.ListNetworkLinksQueryDto]),
    __metadata("design:returntype", Promise)
], NetworkController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir un lien réseau par identifiant' }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'Identifiant du lien réseau',
        format: 'uuid',
    }),
    (0, swagger_1.ApiOkResponse)({ description: 'Lien réseau trouvé' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Lien réseau introuvable' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], NetworkController.prototype, "findById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Créer un lien réseau' }),
    (0, swagger_1.ApiBody)({ type: create_network_link_dto_1.CreateNetworkLinkDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Lien réseau créé' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Source ou cible introuvable' }),
    (0, swagger_1.ApiConflictResponse)({ description: 'Lien réseau déjà actif ou en attente' }),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_network_link_dto_1.CreateNetworkLinkDto]),
    __metadata("design:returntype", void 0)
], NetworkController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: "Mettre à jour le statut d'un lien réseau" }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'Identifiant du lien réseau',
        format: 'uuid',
    }),
    (0, swagger_1.ApiBody)({ type: update_network_link_status_dto_1.UpdateNetworkLinkStatusDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Statut mis à jour' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Lien réseau introuvable' }),
    (0, common_1.Patch)(':id/status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_network_link_status_dto_1.UpdateNetworkLinkStatusDto]),
    __metadata("design:returntype", void 0)
], NetworkController.prototype, "updateStatus", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Activer un lien réseau' }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'Identifiant du lien réseau',
        format: 'uuid',
    }),
    (0, swagger_1.ApiOkResponse)({ description: 'Lien réseau activé' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Lien réseau introuvable' }),
    (0, common_1.Patch)(':id/activate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], NetworkController.prototype, "activate", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Rejeter un lien réseau' }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'Identifiant du lien réseau',
        format: 'uuid',
    }),
    (0, swagger_1.ApiOkResponse)({ description: 'Lien réseau rejeté' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Lien réseau introuvable' }),
    (0, common_1.Patch)(':id/reject'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], NetworkController.prototype, "reject", null);
exports.NetworkController = NetworkController = __decorate([
    (0, swagger_1.ApiTags)('Network'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('network-links'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    __metadata("design:paramtypes", [network_service_1.NetworkService])
], NetworkController);
//# sourceMappingURL=network.controller.js.map