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
exports.AdminUsersQueryDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const pagination_query_dto_1 = require("../../../common/dtos/pagination-query.dto");
const account_status_enum_1 = require("../../../common/enums/account-status.enum");
const user_role_enum_1 = require("../../../common/enums/user-role.enum");
class AdminUsersQueryDto extends pagination_query_dto_1.PaginationQueryDto {
    role;
    status;
    search;
    organizationId;
    organizationName;
}
exports.AdminUsersQueryDto = AdminUsersQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: user_role_enum_1.UserRole }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(user_role_enum_1.UserRole),
    __metadata("design:type", String)
], AdminUsersQueryDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: account_status_enum_1.AccountStatus }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(account_status_enum_1.AccountStatus),
    __metadata("design:type", String)
], AdminUsersQueryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Recherche simple sur firstName, lastName ou phone',
        example: 'koffi',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AdminUsersQueryDto.prototype, "search", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filtrer les chauffeurs affiliés à une organisation (UUID organization)',
        example: 'a3df7f47-4f86-4f89-8d96-542f20fb76e4',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], AdminUsersQueryDto.prototype, "organizationId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filtrer les chauffeurs par nom d’organisation (recherche partielle)',
        example: 'Yely Transport',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AdminUsersQueryDto.prototype, "organizationName", void 0);
//# sourceMappingURL=admin-users-query.dto.js.map