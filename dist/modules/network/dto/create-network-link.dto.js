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
exports.CreateNetworkLinkDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const network_link_type_enum_1 = require("../../../common/enums/network-link-type.enum");
const class_validator_1 = require("class-validator");
class CreateNetworkLinkDto {
    type;
    targetDriverId;
    codeUsed;
    sourceUserId;
    sourceOrganizationId;
}
exports.CreateNetworkLinkDto = CreateNetworkLinkDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: network_link_type_enum_1.NetworkLinkType }),
    (0, class_validator_1.IsEnum)(network_link_type_enum_1.NetworkLinkType),
    __metadata("design:type", String)
], CreateNetworkLinkDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateNetworkLinkDto.prototype, "targetDriverId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'REF-CODE-001', maxLength: 50 }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(50),
    __metadata("design:type", String)
], CreateNetworkLinkDto.prototype, "codeUsed", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ format: 'uuid' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateNetworkLinkDto.prototype, "sourceUserId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ format: 'uuid' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateNetworkLinkDto.prototype, "sourceOrganizationId", void 0);
//# sourceMappingURL=create-network-link.dto.js.map