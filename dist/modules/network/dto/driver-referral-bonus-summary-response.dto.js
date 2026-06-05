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
exports.DriverReferralBonusSummaryResponseDto = exports.DriverReferralBonusSummaryItemDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const referral_bonus_status_enum_1 = require("../../../common/enums/referral-bonus-status.enum");
class DriverReferralBonusSummaryItemDto {
    driverId;
    firstName;
    lastName;
    phone;
    confirmedTransactionsCount;
    bonusStatus;
    bonusAmount;
}
exports.DriverReferralBonusSummaryItemDto = DriverReferralBonusSummaryItemDto;
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    __metadata("design:type", String)
], DriverReferralBonusSummaryItemDto.prototype, "driverId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], DriverReferralBonusSummaryItemDto.prototype, "firstName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], DriverReferralBonusSummaryItemDto.prototype, "lastName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], DriverReferralBonusSummaryItemDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], DriverReferralBonusSummaryItemDto.prototype, "confirmedTransactionsCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: referral_bonus_status_enum_1.ReferralBonusStatus }),
    __metadata("design:type", String)
], DriverReferralBonusSummaryItemDto.prototype, "bonusStatus", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Montant unitaire du bonus par filleul en FCFA.',
        example: 500,
    }),
    __metadata("design:type", Number)
], DriverReferralBonusSummaryItemDto.prototype, "bonusAmount", void 0);
class DriverReferralBonusSummaryResponseDto {
    totalReferralsCount;
    pendingReferralsCount;
    eligibleReferralsCount;
    pendingBonusAmount;
    availableBonusAmount;
    referrals;
}
exports.DriverReferralBonusSummaryResponseDto = DriverReferralBonusSummaryResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], DriverReferralBonusSummaryResponseDto.prototype, "totalReferralsCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], DriverReferralBonusSummaryResponseDto.prototype, "pendingReferralsCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], DriverReferralBonusSummaryResponseDto.prototype, "eligibleReferralsCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1000 }),
    __metadata("design:type", Number)
], DriverReferralBonusSummaryResponseDto.prototype, "pendingBonusAmount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1500 }),
    __metadata("design:type", Number)
], DriverReferralBonusSummaryResponseDto.prototype, "availableBonusAmount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: DriverReferralBonusSummaryItemDto, isArray: true }),
    __metadata("design:type", Array)
], DriverReferralBonusSummaryResponseDto.prototype, "referrals", void 0);
//# sourceMappingURL=driver-referral-bonus-summary-response.dto.js.map