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
exports.ApplyAffiliationResultDto = exports.ApplyAffiliationDriverDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const account_status_enum_1 = require("../../../common/enums/account-status.enum");
const user_role_enum_1 = require("../../../common/enums/user-role.enum");
const driver_affiliation_response_dto_1 = require("./driver-affiliation-response.dto");
class ApplyAffiliationDriverDto {
    id;
    firstName;
    lastName;
    phone;
    role;
    status;
}
exports.ApplyAffiliationDriverDto = ApplyAffiliationDriverDto;
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    __metadata("design:type", String)
], ApplyAffiliationDriverDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ApplyAffiliationDriverDto.prototype, "firstName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ApplyAffiliationDriverDto.prototype, "lastName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ApplyAffiliationDriverDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: user_role_enum_1.UserRole }),
    __metadata("design:type", String)
], ApplyAffiliationDriverDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: account_status_enum_1.AccountStatus }),
    __metadata("design:type", String)
], ApplyAffiliationDriverDto.prototype, "status", void 0);
class ApplyAffiliationResultDto {
    driver;
    organization;
    networkLink;
    membership;
    alreadyActive;
}
exports.ApplyAffiliationResultDto = ApplyAffiliationResultDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: ApplyAffiliationDriverDto }),
    __metadata("design:type", ApplyAffiliationDriverDto)
], ApplyAffiliationResultDto.prototype, "driver", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: driver_affiliation_response_dto_1.DriverAffiliationOrganizationDto }),
    __metadata("design:type", driver_affiliation_response_dto_1.DriverAffiliationOrganizationDto)
], ApplyAffiliationResultDto.prototype, "organization", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: driver_affiliation_response_dto_1.DriverAffiliationNetworkLinkDto }),
    __metadata("design:type", driver_affiliation_response_dto_1.DriverAffiliationNetworkLinkDto)
], ApplyAffiliationResultDto.prototype, "networkLink", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: driver_affiliation_response_dto_1.DriverAffiliationMembershipDto }),
    __metadata("design:type", driver_affiliation_response_dto_1.DriverAffiliationMembershipDto)
], ApplyAffiliationResultDto.prototype, "membership", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], ApplyAffiliationResultDto.prototype, "alreadyActive", void 0);
//# sourceMappingURL=apply-affiliation-result.dto.js.map