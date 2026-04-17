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
exports.UpdateOrganizationDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const account_status_enum_1 = require("../../../common/enums/account-status.enum");
const kyc_status_enum_1 = require("../../../common/enums/kyc-status.enum");
const class_validator_1 = require("class-validator");
class UpdateOrganizationDto {
    name;
    affiliationCode;
    rccm;
    legalRepresentativeName;
    status;
    kycStatus;
}
exports.UpdateOrganizationDto = UpdateOrganizationDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Yely Corporate', maxLength: 150 }),
    (0, class_transformer_1.Transform)(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], UpdateOrganizationDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'YELYORG002', maxLength: 50 }),
    (0, class_transformer_1.Transform)(({ value }) => typeof value === 'string' ? value.trim().toUpperCase() : value),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(50),
    __metadata("design:type", String)
], UpdateOrganizationDto.prototype, "affiliationCode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'CI-ABJ-2026-B-12345', maxLength: 80 }),
    (0, class_transformer_1.Transform)(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(80),
    __metadata("design:type", String)
], UpdateOrganizationDto.prototype, "rccm", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Awa Kouassi', maxLength: 150 }),
    (0, class_transformer_1.Transform)(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], UpdateOrganizationDto.prototype, "legalRepresentativeName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: account_status_enum_1.AccountStatus }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(account_status_enum_1.AccountStatus),
    __metadata("design:type", String)
], UpdateOrganizationDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: kyc_status_enum_1.KycStatus }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(kyc_status_enum_1.KycStatus),
    __metadata("design:type", String)
], UpdateOrganizationDto.prototype, "kycStatus", void 0);
//# sourceMappingURL=update-organization.dto.js.map