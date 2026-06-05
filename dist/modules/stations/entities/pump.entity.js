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
exports.Pump = void 0;
const base_entity_1 = require("../../../common/base/base.entity");
const typeorm_1 = require("typeorm");
const station_entity_1 = require("./station.entity");
let Pump = class Pump extends base_entity_1.AppBaseEntity {
    stationId;
    station;
    label;
    pumpCode;
    fuelType;
    isActive;
};
exports.Pump = Pump;
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', name: 'station_id' }),
    __metadata("design:type", String)
], Pump.prototype, "stationId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => station_entity_1.Station, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'station_id' }),
    __metadata("design:type", station_entity_1.Station)
], Pump.prototype, "station", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], Pump.prototype, "label", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'pump_code', length: 30 }),
    __metadata("design:type", String)
], Pump.prototype, "pumpCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'fuel_type', length: 30, nullable: true }),
    __metadata("design:type", Object)
], Pump.prototype, "fuelType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', name: 'is_active', default: true }),
    __metadata("design:type", Boolean)
], Pump.prototype, "isActive", void 0);
exports.Pump = Pump = __decorate([
    (0, typeorm_1.Entity)('pumps'),
    (0, typeorm_1.Index)('idx_pumps_station_id', ['stationId']),
    (0, typeorm_1.Index)('uq_pumps_station_id_pump_code', ['stationId', 'pumpCode'], {
        unique: true,
    })
], Pump);
//# sourceMappingURL=pump.entity.js.map