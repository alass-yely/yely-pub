"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StationBrandsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const station_brand_entity_1 = require("./entities/station-brand.entity");
const station_brands_controller_1 = require("./station-brands.controller");
const station_brands_service_1 = require("./station-brands.service");
let StationBrandsModule = class StationBrandsModule {
};
exports.StationBrandsModule = StationBrandsModule;
exports.StationBrandsModule = StationBrandsModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([station_brand_entity_1.StationBrand])],
        controllers: [station_brands_controller_1.StationBrandsController],
        providers: [station_brands_service_1.StationBrandsService, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard],
        exports: [station_brands_service_1.StationBrandsService],
    })
], StationBrandsModule);
//# sourceMappingURL=station-brands.module.js.map