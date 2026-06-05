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
exports.Organization = void 0;
const base_entity_1 = require("../../../common/base/base.entity");
const account_status_enum_1 = require("../../../common/enums/account-status.enum");
const kyc_status_enum_1 = require("../../../common/enums/kyc-status.enum");
const user_entity_1 = require("../../users/entities/user.entity");
const typeorm_1 = require("typeorm");
let Organization = class Organization extends base_entity_1.AppBaseEntity {
    name;
    affiliationCode;
    rccm;
    email;
    vehicleCount;
    legalRepresentativeName;
    status;
    kycStatus;
    ownerId;
    owner;
};
exports.Organization = Organization;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 150 }),
    __metadata("design:type", String)
], Organization.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Index)('uq_organizations_affiliation_code', { unique: true }),
    (0, typeorm_1.Column)({ type: 'varchar', name: 'affiliation_code', length: 50 }),
    __metadata("design:type", String)
], Organization.prototype, "affiliationCode", void 0);
__decorate([
    (0, typeorm_1.Index)('uq_organizations_rccm', { unique: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 80 }),
    __metadata("design:type", String)
], Organization.prototype, "rccm", void 0);
__decorate([
    (0, typeorm_1.Index)('uq_organizations_email', { unique: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 150 }),
    __metadata("design:type", String)
], Organization.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', name: 'vehicle_count', nullable: true }),
    __metadata("design:type", Object)
], Organization.prototype, "vehicleCount", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'legal_representative_name',
        length: 150,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Organization.prototype, "legalRepresentativeName", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: account_status_enum_1.AccountStatus,
        default: account_status_enum_1.AccountStatus.PENDING,
    }),
    __metadata("design:type", String)
], Organization.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: kyc_status_enum_1.KycStatus,
        name: 'kyc_status',
        default: kyc_status_enum_1.KycStatus.NOT_SUBMITTED,
    }),
    __metadata("design:type", String)
], Organization.prototype, "kycStatus", void 0);
__decorate([
    (0, typeorm_1.Index)('idx_organizations_owner_id', ['ownerId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'owner_id' }),
    __metadata("design:type", String)
], Organization.prototype, "ownerId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'owner_id' }),
    __metadata("design:type", user_entity_1.User)
], Organization.prototype, "owner", void 0);
exports.Organization = Organization = __decorate([
    (0, typeorm_1.Entity)('organizations'),
    (0, typeorm_1.Index)('idx_organizations_status', ['status']),
    (0, typeorm_1.Index)('idx_organizations_kyc_status', ['kycStatus'])
], Organization);
//# sourceMappingURL=organization.entity.js.map