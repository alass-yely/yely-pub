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
exports.KycRecord = void 0;
const base_entity_1 = require("../../../common/base/base.entity");
const kyc_status_enum_1 = require("../../../common/enums/kyc-status.enum");
const typeorm_1 = require("typeorm");
let KycRecord = class KycRecord extends base_entity_1.AppBaseEntity {
    entityType;
    entityId;
    documentType;
    documentUrl;
    status;
    rejectionReason;
    reviewedById;
    reviewedAt;
};
exports.KycRecord = KycRecord;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'entity_type', length: 30 }),
    __metadata("design:type", String)
], KycRecord.prototype, "entityType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', name: 'entity_id' }),
    __metadata("design:type", String)
], KycRecord.prototype, "entityId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'document_type', length: 80 }),
    __metadata("design:type", String)
], KycRecord.prototype, "documentType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'document_url' }),
    __metadata("design:type", String)
], KycRecord.prototype, "documentUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: kyc_status_enum_1.KycStatus,
        default: kyc_status_enum_1.KycStatus.PENDING,
    }),
    __metadata("design:type", String)
], KycRecord.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'rejection_reason', nullable: true }),
    __metadata("design:type", Object)
], KycRecord.prototype, "rejectionReason", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', name: 'reviewed_by_id', nullable: true }),
    __metadata("design:type", Object)
], KycRecord.prototype, "reviewedById", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', name: 'reviewed_at', nullable: true }),
    __metadata("design:type", Object)
], KycRecord.prototype, "reviewedAt", void 0);
exports.KycRecord = KycRecord = __decorate([
    (0, typeorm_1.Entity)('kyc_records'),
    (0, typeorm_1.Index)('idx_kyc_records_status', ['status']),
    (0, typeorm_1.Index)('idx_kyc_records_entity', ['entityType', 'entityId'])
], KycRecord);
//# sourceMappingURL=kyc-record.entity.js.map