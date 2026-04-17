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
Object.defineProperty(exports, "__esModule", { value: true });
exports.StationBrand = void 0;
const base_entity_1 = require("../../../common/base/base.entity");
const typeorm_1 = require("typeorm");
let StationBrand = class StationBrand extends base_entity_1.AppBaseEntity {
    name;
    code;
    cashbackRatePerLiter;
    isActive;
};
exports.StationBrand = StationBrand;
__decorate([
    (0, typeorm_1.Index)('uq_station_brands_name', { unique: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], StationBrand.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Index)('uq_station_brands_code', { unique: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 40 }),
    __metadata("design:type", String)
], StationBrand.prototype, "code", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', name: 'cashback_rate_per_liter', precision: 12, scale: 4 }),
    __metadata("design:type", String)
], StationBrand.prototype, "cashbackRatePerLiter", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', name: 'is_active', default: true }),
    __metadata("design:type", Boolean)
], StationBrand.prototype, "isActive", void 0);
exports.StationBrand = StationBrand = __decorate([
    (0, typeorm_1.Entity)('station_brands')
], StationBrand);
//# sourceMappingURL=station-brand.entity.js.map