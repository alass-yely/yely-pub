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
exports.Station = void 0;
const base_entity_1 = require("../../../common/base/base.entity");
const account_status_enum_1 = require("../../../common/enums/account-status.enum");
const kyc_status_enum_1 = require("../../../common/enums/kyc-status.enum");
const user_entity_1 = require("../../users/entities/user.entity");
const station_brand_entity_1 = require("../../station-brands/entities/station-brand.entity");
const typeorm_1 = require("typeorm");
let Station = class Station extends base_entity_1.AppBaseEntity {
    name;
    stationCode;
    rccm;
    managerName;
    address;
    status;
    kycStatus;
    brandId;
    ownerId;
    brand;
    owner;
};
exports.Station = Station;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 150 }),
    __metadata("design:type", String)
], Station.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Index)('uq_stations_station_code', { unique: true }),
    (0, typeorm_1.Column)({ type: 'varchar', name: 'station_code', length: 50 }),
    __metadata("design:type", String)
], Station.prototype, "stationCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 80, nullable: true }),
    __metadata("design:type", Object)
], Station.prototype, "rccm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'manager_name',
        length: 150,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Station.prototype, "managerName", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', nullable: true }),
    __metadata("design:type", Object)
], Station.prototype, "address", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: account_status_enum_1.AccountStatus,
        default: account_status_enum_1.AccountStatus.PENDING,
    }),
    __metadata("design:type", String)
], Station.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: kyc_status_enum_1.KycStatus,
        name: 'kyc_status',
        default: kyc_status_enum_1.KycStatus.NOT_SUBMITTED,
    }),
    __metadata("design:type", String)
], Station.prototype, "kycStatus", void 0);
__decorate([
    (0, typeorm_1.Index)('idx_stations_brand_id', ['brandId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'brand_id' }),
    __metadata("design:type", String)
], Station.prototype, "brandId", void 0);
__decorate([
    (0, typeorm_1.Index)('idx_stations_owner_id', ['ownerId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'owner_id' }),
    __metadata("design:type", String)
], Station.prototype, "ownerId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => station_brand_entity_1.StationBrand, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'brand_id' }),
    __metadata("design:type", station_brand_entity_1.StationBrand)
], Station.prototype, "brand", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'owner_id' }),
    __metadata("design:type", user_entity_1.User)
], Station.prototype, "owner", void 0);
exports.Station = Station = __decorate([
    (0, typeorm_1.Entity)('stations'),
    (0, typeorm_1.Index)('idx_stations_status', ['status']),
    (0, typeorm_1.Index)('idx_stations_kyc_status', ['kycStatus'])
], Station);
//# sourceMappingURL=station.entity.js.map