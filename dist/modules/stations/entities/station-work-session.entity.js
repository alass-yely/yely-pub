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
exports.StationWorkSession = void 0;
const base_entity_1 = require("../../../common/base/base.entity");
const station_work_session_status_enum_1 = require("../../../common/enums/station-work-session-status.enum");
const user_entity_1 = require("../../users/entities/user.entity");
const typeorm_1 = require("typeorm");
const pump_entity_1 = require("./pump.entity");
const station_entity_1 = require("./station.entity");
let StationWorkSession = class StationWorkSession extends base_entity_1.AppBaseEntity {
    stationId;
    pumpId;
    userId;
    status;
    openedAt;
    closedAt;
    station;
    pump;
    user;
};
exports.StationWorkSession = StationWorkSession;
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', name: 'station_id' }),
    __metadata("design:type", String)
], StationWorkSession.prototype, "stationId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', name: 'pump_id' }),
    __metadata("design:type", String)
], StationWorkSession.prototype, "pumpId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', name: 'user_id' }),
    __metadata("design:type", String)
], StationWorkSession.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 20, default: station_work_session_status_enum_1.StationWorkSessionStatus.OPEN }),
    __metadata("design:type", String)
], StationWorkSession.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', name: 'opened_at' }),
    __metadata("design:type", Date)
], StationWorkSession.prototype, "openedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', name: 'closed_at', nullable: true }),
    __metadata("design:type", Object)
], StationWorkSession.prototype, "closedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => station_entity_1.Station, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'station_id' }),
    __metadata("design:type", station_entity_1.Station)
], StationWorkSession.prototype, "station", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => pump_entity_1.Pump, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'pump_id' }),
    __metadata("design:type", pump_entity_1.Pump)
], StationWorkSession.prototype, "pump", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], StationWorkSession.prototype, "user", void 0);
exports.StationWorkSession = StationWorkSession = __decorate([
    (0, typeorm_1.Entity)('station_work_sessions'),
    (0, typeorm_1.Index)('idx_station_work_sessions_station_id', ['stationId']),
    (0, typeorm_1.Index)('idx_station_work_sessions_pump_id', ['pumpId']),
    (0, typeorm_1.Index)('idx_station_work_sessions_user_id', ['userId']),
    (0, typeorm_1.Index)('idx_station_work_sessions_status', ['status']),
    (0, typeorm_1.Index)('idx_station_work_sessions_opened_at', ['openedAt'])
], StationWorkSession);
//# sourceMappingURL=station-work-session.entity.js.map