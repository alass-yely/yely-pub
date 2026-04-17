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
exports.DriverAffiliationResponseDto = exports.DriverAffiliationNetworkLinkDto = exports.DriverAffiliationMembershipDto = exports.DriverAffiliationOrganizationDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const account_status_enum_1 = require("../../../common/enums/account-status.enum");
const network_link_status_enum_1 = require("../../../common/enums/network-link-status.enum");
const network_link_type_enum_1 = require("../../../common/enums/network-link-type.enum");
class DriverAffiliationOrganizationDto {
    id;
    name;
    affiliationCode;
    status;
}
exports.DriverAffiliationOrganizationDto = DriverAffiliationOrganizationDto;
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    __metadata("design:type", String)
], DriverAffiliationOrganizationDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], DriverAffiliationOrganizationDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], DriverAffiliationOrganizationDto.prototype, "affiliationCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: account_status_enum_1.AccountStatus }),
    __metadata("design:type", String)
], DriverAffiliationOrganizationDto.prototype, "status", void 0);
class DriverAffiliationMembershipDto {
    id;
    organizationId;
    driverId;
    isActive;
    approvedAt;
}
exports.DriverAffiliationMembershipDto = DriverAffiliationMembershipDto;
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    __metadata("design:type", String)
], DriverAffiliationMembershipDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    __metadata("design:type", String)
], DriverAffiliationMembershipDto.prototype, "organizationId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    __metadata("design:type", String)
], DriverAffiliationMembershipDto.prototype, "driverId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], DriverAffiliationMembershipDto.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    __metadata("design:type", Object)
], DriverAffiliationMembershipDto.prototype, "approvedAt", void 0);
class DriverAffiliationNetworkLinkDto {
    id;
    type;
    status;
    codeUsed;
}
exports.DriverAffiliationNetworkLinkDto = DriverAffiliationNetworkLinkDto;
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    __metadata("design:type", String)
], DriverAffiliationNetworkLinkDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: network_link_type_enum_1.NetworkLinkType }),
    __metadata("design:type", String)
], DriverAffiliationNetworkLinkDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: network_link_status_enum_1.NetworkLinkStatus }),
    __metadata("design:type", String)
], DriverAffiliationNetworkLinkDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], DriverAffiliationNetworkLinkDto.prototype, "codeUsed", void 0);
class DriverAffiliationResponseDto {
    organization;
    membership;
    networkLink;
}
exports.DriverAffiliationResponseDto = DriverAffiliationResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: DriverAffiliationOrganizationDto }),
    __metadata("design:type", DriverAffiliationOrganizationDto)
], DriverAffiliationResponseDto.prototype, "organization", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: DriverAffiliationMembershipDto, nullable: true }),
    __metadata("design:type", Object)
], DriverAffiliationResponseDto.prototype, "membership", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: DriverAffiliationNetworkLinkDto, nullable: true }),
    __metadata("design:type", Object)
], DriverAffiliationResponseDto.prototype, "networkLink", void 0);
//# sourceMappingURL=driver-affiliation-response.dto.js.map