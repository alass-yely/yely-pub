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
exports.StationBrandsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const list_query_dto_1 = require("../../common/dto/list-query.dto");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const create_station_brand_dto_1 = require("./dto/create-station-brand.dto");
const update_station_brand_dto_1 = require("./dto/update-station-brand.dto");
const station_brands_service_1 = require("./station-brands.service");
let StationBrandsController = class StationBrandsController {
    stationBrandsService;
    constructor(stationBrandsService) {
        this.stationBrandsService = stationBrandsService;
    }
    findAll(query) {
        return this.stationBrandsService.findAll(query);
    }
    findById(id) {
        return this.stationBrandsService.findById(id);
    }
    create(dto) {
        return this.stationBrandsService.create(dto);
    }
    update(id, dto) {
        return this.stationBrandsService.update(id, dto);
    }
    activate(id) {
        return this.stationBrandsService.activate(id);
    }
    deactivate(id) {
        return this.stationBrandsService.deactivate(id);
    }
};
exports.StationBrandsController = StationBrandsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister les marques partenaires' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste des marques partenaires' }),
    (0, swagger_1.ApiForbiddenResponse)({
        description: 'Opération réservée à STATION_MANAGER, STATION_OWNER ou YELY_ADMIN',
    }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_MANAGER, user_role_enum_1.UserRole.STATION_OWNER, user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [list_query_dto_1.ListQueryDto]),
    __metadata("design:returntype", Promise)
], StationBrandsController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir une marque partenaire par identifiant' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant de la marque station', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Marque partenaire trouvée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Marque partenaire introuvable' }),
    (0, swagger_1.ApiForbiddenResponse)({
        description: 'Opération réservée à STATION_MANAGER, STATION_OWNER ou YELY_ADMIN',
    }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STATION_MANAGER, user_role_enum_1.UserRole.STATION_OWNER, user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StationBrandsController.prototype, "findById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Créer une marque partenaire' }),
    (0, swagger_1.ApiBody)({ type: create_station_brand_dto_1.CreateStationBrandDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Marque partenaire créée' }),
    (0, swagger_1.ApiConflictResponse)({ description: 'Nom ou code déjà existant' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_station_brand_dto_1.CreateStationBrandDto]),
    __metadata("design:returntype", Promise)
], StationBrandsController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Mettre à jour une marque partenaire' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant de la marque station', format: 'uuid' }),
    (0, swagger_1.ApiBody)({ type: update_station_brand_dto_1.UpdateStationBrandDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Marque partenaire mise à jour' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Marque partenaire introuvable' }),
    (0, swagger_1.ApiConflictResponse)({ description: 'Nom ou code déjà existant' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_station_brand_dto_1.UpdateStationBrandDto]),
    __metadata("design:returntype", Promise)
], StationBrandsController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Activer une marque partenaire' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant de la marque station', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Marque partenaire activée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Marque partenaire introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Patch)(':id/activate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StationBrandsController.prototype, "activate", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Désactiver une marque partenaire' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant de la marque station', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Marque partenaire désactivée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Marque partenaire introuvable' }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, common_1.Patch)(':id/deactivate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StationBrandsController.prototype, "deactivate", null);
exports.StationBrandsController = StationBrandsController = __decorate([
    (0, swagger_1.ApiTags)('Station Brands'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('station-brands'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard),
    __metadata("design:paramtypes", [station_brands_service_1.StationBrandsService])
], StationBrandsController);
//# sourceMappingURL=station-brands.controller.js.map