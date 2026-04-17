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
exports.CashbackEntry = void 0;
const base_entity_1 = require("../../../common/base/base.entity");
const cashback_source_enum_1 = require("../../../common/enums/cashback-source.enum");
const station_brand_entity_1 = require("../../station-brands/entities/station-brand.entity");
const station_entity_1 = require("../../stations/entities/station.entity");
const transaction_entity_1 = require("../../transactions/entities/transaction.entity");
const user_entity_1 = require("../../users/entities/user.entity");
const typeorm_1 = require("typeorm");
let CashbackEntry = class CashbackEntry extends base_entity_1.AppBaseEntity {
    driverId;
    stationId;
    stationBrandId;
    transactionId;
    source;
    liters;
    rate;
    amount;
    driver;
    station;
    stationBrand;
    transaction;
};
exports.CashbackEntry = CashbackEntry;
__decorate([
    (0, typeorm_1.Index)('idx_cashback_entries_driver_id', ['driverId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'driver_id' }),
    __metadata("design:type", String)
], CashbackEntry.prototype, "driverId", void 0);
__decorate([
    (0, typeorm_1.Index)('idx_cashback_entries_station_id', ['stationId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'station_id' }),
    __metadata("design:type", String)
], CashbackEntry.prototype, "stationId", void 0);
__decorate([
    (0, typeorm_1.Index)('idx_cashback_entries_station_brand_id', ['stationBrandId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'station_brand_id' }),
    __metadata("design:type", String)
], CashbackEntry.prototype, "stationBrandId", void 0);
__decorate([
    (0, typeorm_1.Index)('uq_cashback_entries_transaction_id', ['transactionId'], {
        unique: true,
    }),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'transaction_id' }),
    __metadata("design:type", String)
], CashbackEntry.prototype, "transactionId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: cashback_source_enum_1.CashbackSource,
        default: cashback_source_enum_1.CashbackSource.TRANSACTION,
    }),
    __metadata("design:type", String)
], CashbackEntry.prototype, "source", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 12, scale: 3 }),
    __metadata("design:type", String)
], CashbackEntry.prototype, "liters", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 12, scale: 4 }),
    __metadata("design:type", String)
], CashbackEntry.prototype, "rate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 14, scale: 2 }),
    __metadata("design:type", String)
], CashbackEntry.prototype, "amount", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'driver_id' }),
    __metadata("design:type", user_entity_1.User)
], CashbackEntry.prototype, "driver", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => station_entity_1.Station, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'station_id' }),
    __metadata("design:type", station_entity_1.Station)
], CashbackEntry.prototype, "station", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => station_brand_entity_1.StationBrand, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'station_brand_id' }),
    __metadata("design:type", station_brand_entity_1.StationBrand)
], CashbackEntry.prototype, "stationBrand", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => transaction_entity_1.Transaction, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'transaction_id' }),
    __metadata("design:type", transaction_entity_1.Transaction)
], CashbackEntry.prototype, "transaction", void 0);
exports.CashbackEntry = CashbackEntry = __decorate([
    (0, typeorm_1.Entity)('cashback_entries'),
    (0, typeorm_1.Index)('idx_cashback_entries_source', ['source'])
], CashbackEntry);
//# sourceMappingURL=cashback-entry.entity.js.map