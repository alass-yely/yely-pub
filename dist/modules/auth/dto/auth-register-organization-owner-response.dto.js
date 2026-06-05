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
exports.AuthRegisterOrganizationOwnerResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const account_status_enum_1 = require("../../../common/enums/account-status.enum");
const auth_tokens_response_dto_1 = require("./auth-tokens-response.dto");
const auth_user_response_dto_1 = require("./auth-user-response.dto");
class AuthOrganizationResponseDto {
    id;
    name;
    rccm;
    affiliationCode;
    status;
}
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    __metadata("design:type", String)
], AuthOrganizationResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AuthOrganizationResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AuthOrganizationResponseDto.prototype, "rccm", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AuthOrganizationResponseDto.prototype, "affiliationCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: account_status_enum_1.AccountStatus }),
    __metadata("design:type", String)
], AuthOrganizationResponseDto.prototype, "status", void 0);
class AuthRegisterOrganizationOwnerResponseDto extends auth_tokens_response_dto_1.AuthTokensResponseDto {
    user;
    organization;
}
exports.AuthRegisterOrganizationOwnerResponseDto = AuthRegisterOrganizationOwnerResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: auth_user_response_dto_1.AuthUserResponseDto }),
    __metadata("design:type", auth_user_response_dto_1.AuthUserResponseDto)
], AuthRegisterOrganizationOwnerResponseDto.prototype, "user", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: AuthOrganizationResponseDto }),
    __metadata("design:type", AuthOrganizationResponseDto)
], AuthRegisterOrganizationOwnerResponseDto.prototype, "organization", void 0);
//# sourceMappingURL=auth-register-organization-owner-response.dto.js.map