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
exports.Transaction = void 0;
const base_entity_1 = require("../../../common/base/base.entity");
const fuel_type_enum_1 = require("../../../common/enums/fuel-type.enum");
const transaction_status_enum_1 = require("../../../common/enums/transaction-status.enum");
const organization_entity_1 = require("../../organizations/entities/organization.entity");
const pump_entity_1 = require("../../stations/entities/pump.entity");
const station_work_session_entity_1 = require("../../stations/entities/station-work-session.entity");
const station_entity_1 = require("../../stations/entities/station.entity");
const user_entity_1 = require("../../users/entities/user.entity");
const typeorm_1 = require("typeorm");
let Transaction = class Transaction extends base_entity_1.AppBaseEntity {
    reference;
    driverId;
    cashierId;
    pumpId;
    workSessionId;
    stationId;
    organizationId;
    fuelType;
    liters;
    amount;
    pumpPhotoUrl;
    cashbackRatePerLiter;
    cashbackAmount;
    status;
    confirmedAt;
    cancellationReason;
    isFlagged;
    flagReason;
    driver;
    cashier;
    pump;
    workSession;
    station;
    organization;
};
exports.Transaction = Transaction;
__decorate([
    (0, typeorm_1.Index)('uq_transactions_reference', { unique: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 80 }),
    __metadata("design:type", String)
], Transaction.prototype, "reference", void 0);
__decorate([
    (0, typeorm_1.Index)('idx_transactions_driver_id', ['driverId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'driver_id' }),
    __metadata("design:type", String)
], Transaction.prototype, "driverId", void 0);
__decorate([
    (0, typeorm_1.Index)('idx_transactions_cashier_id', ['cashierId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'cashier_id' }),
    __metadata("design:type", String)
], Transaction.prototype, "cashierId", void 0);
__decorate([
    (0, typeorm_1.Index)('idx_transactions_pump_id', ['pumpId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'pump_id', nullable: true }),
    __metadata("design:type", Object)
], Transaction.prototype, "pumpId", void 0);
__decorate([
    (0, typeorm_1.Index)('idx_transactions_work_session_id', ['workSessionId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'work_session_id', nullable: true }),
    __metadata("design:type", Object)
], Transaction.prototype, "workSessionId", void 0);
__decorate([
    (0, typeorm_1.Index)('idx_transactions_station_id', ['stationId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'station_id' }),
    __metadata("design:type", String)
], Transaction.prototype, "stationId", void 0);
__decorate([
    (0, typeorm_1.Index)('idx_transactions_organization_id', ['organizationId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'organization_id', nullable: true }),
    __metadata("design:type", Object)
], Transaction.prototype, "organizationId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: fuel_type_enum_1.FuelType, name: 'fuel_type' }),
    __metadata("design:type", String)
], Transaction.prototype, "fuelType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 12, scale: 3 }),
    __metadata("design:type", String)
], Transaction.prototype, "liters", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 14, scale: 2 }),
    __metadata("design:type", String)
], Transaction.prototype, "amount", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'pump_photo_url' }),
    __metadata("design:type", String)
], Transaction.prototype, "pumpPhotoUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'decimal',
        name: 'cashback_rate_per_liter',
        precision: 12,
        scale: 4,
    }),
    __metadata("design:type", String)
], Transaction.prototype, "cashbackRatePerLiter", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', name: 'cashback_amount', precision: 14, scale: 2 }),
    __metadata("design:type", String)
], Transaction.prototype, "cashbackAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: transaction_status_enum_1.TransactionStatus,
        default: transaction_status_enum_1.TransactionStatus.DRAFT,
    }),
    __metadata("design:type", String)
], Transaction.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', name: 'confirmed_at', nullable: true }),
    __metadata("design:type", Object)
], Transaction.prototype, "confirmedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'cancellation_reason', nullable: true }),
    __metadata("design:type", Object)
], Transaction.prototype, "cancellationReason", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', name: 'is_flagged', default: false }),
    __metadata("design:type", Boolean)
], Transaction.prototype, "isFlagged", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'flag_reason', nullable: true }),
    __metadata("design:type", Object)
], Transaction.prototype, "flagReason", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'driver_id' }),
    __metadata("design:type", user_entity_1.User)
], Transaction.prototype, "driver", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'cashier_id' }),
    __metadata("design:type", user_entity_1.User)
], Transaction.prototype, "cashier", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => pump_entity_1.Pump, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'pump_id' }),
    __metadata("design:type", Object)
], Transaction.prototype, "pump", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => station_work_session_entity_1.StationWorkSession, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'work_session_id' }),
    __metadata("design:type", Object)
], Transaction.prototype, "workSession", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => station_entity_1.Station, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'station_id' }),
    __metadata("design:type", station_entity_1.Station)
], Transaction.prototype, "station", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => organization_entity_1.Organization, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'organization_id' }),
    __metadata("design:type", Object)
], Transaction.prototype, "organization", void 0);
exports.Transaction = Transaction = __decorate([
    (0, typeorm_1.Entity)('transactions'),
    (0, typeorm_1.Index)('idx_transactions_status', ['status'])
], Transaction);
//# sourceMappingURL=transaction.entity.js.map