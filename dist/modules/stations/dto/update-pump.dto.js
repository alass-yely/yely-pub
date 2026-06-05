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
exports.UpdatePumpDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const fuel_type_enum_1 = require("../../../common/enums/fuel-type.enum");
class UpdatePumpDto {
    label;
    pumpCode;
    fuelType;
}
exports.UpdatePumpDto = UpdatePumpDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Pompe Diesel 2', maxLength: 100 }),
    (0, class_transformer_1.Transform)(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], UpdatePumpDto.prototype, "label", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'P02', maxLength: 30 }),
    (0, class_transformer_1.Transform)(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(30),
    __metadata("design:type", String)
], UpdatePumpDto.prototype, "pumpCode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: fuel_type_enum_1.FuelType }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(fuel_type_enum_1.FuelType),
    __metadata("design:type", String)
], UpdatePumpDto.prototype, "fuelType", void 0);
//# sourceMappingURL=update-pump.dto.js.map