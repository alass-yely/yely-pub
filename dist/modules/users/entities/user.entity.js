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
exports.User = void 0;
const base_entity_1 = require("../../../common/base/base.entity");
const account_status_enum_1 = require("../../../common/enums/account-status.enum");
const user_role_enum_1 = require("../../../common/enums/user-role.enum");
const typeorm_1 = require("typeorm");
let User = class User extends base_entity_1.AppBaseEntity {
    phone;
    email;
    pinHash;
    firstName;
    lastName;
    role;
    status;
    isPhoneVerified;
    qrCodeToken;
    referralCode;
    lastLoginAt;
    activatedById;
    activatedAt;
    suspendedAt;
    isTestAccount;
    activatedBy;
};
exports.User = User;
__decorate([
    (0, typeorm_1.Index)('uq_users_phone', { unique: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 20 }),
    __metadata("design:type", String)
], User.prototype, "phone", void 0);
__decorate([
    (0, typeorm_1.Index)('uq_users_email', { unique: true }),
    (0, typeorm_1.Column)({ type: 'varchar', length: 150, nullable: true }),
    __metadata("design:type", Object)
], User.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'pin_hash' }),
    __metadata("design:type", String)
], User.prototype, "pinHash", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'first_name', length: 100 }),
    __metadata("design:type", String)
], User.prototype, "firstName", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'last_name', length: 100 }),
    __metadata("design:type", String)
], User.prototype, "lastName", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: user_role_enum_1.UserRole }),
    __metadata("design:type", String)
], User.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: account_status_enum_1.AccountStatus,
        default: account_status_enum_1.AccountStatus.PENDING,
    }),
    __metadata("design:type", String)
], User.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', name: 'is_phone_verified', default: false }),
    __metadata("design:type", Boolean)
], User.prototype, "isPhoneVerified", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'qr_code_token', nullable: true }),
    __metadata("design:type", Object)
], User.prototype, "qrCodeToken", void 0);
__decorate([
    (0, typeorm_1.Index)('uq_users_referral_code', { unique: true }),
    (0, typeorm_1.Column)({
        type: 'varchar',
        name: 'referral_code',
        length: 50,
        nullable: true,
    }),
    __metadata("design:type", Object)
], User.prototype, "referralCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', name: 'last_login_at', nullable: true }),
    __metadata("design:type", Object)
], User.prototype, "lastLoginAt", void 0);
__decorate([
    (0, typeorm_1.Index)('idx_users_activated_by_id', ['activatedById']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'activated_by_id', nullable: true }),
    __metadata("design:type", Object)
], User.prototype, "activatedById", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', name: 'activated_at', nullable: true }),
    __metadata("design:type", Object)
], User.prototype, "activatedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', name: 'suspended_at', nullable: true }),
    __metadata("design:type", Object)
], User.prototype, "suspendedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', name: 'is_test_account', default: false }),
    __metadata("design:type", Boolean)
], User.prototype, "isTestAccount", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => User, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'activated_by_id' }),
    __metadata("design:type", Object)
], User.prototype, "activatedBy", void 0);
exports.User = User = __decorate([
    (0, typeorm_1.Entity)('users'),
    (0, typeorm_1.Index)('idx_users_role', ['role']),
    (0, typeorm_1.Index)('idx_users_status', ['status'])
], User);
//# sourceMappingURL=user.entity.js.map