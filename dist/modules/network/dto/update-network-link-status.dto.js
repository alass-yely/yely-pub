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
exports.UpdateNetworkLinkStatusDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const network_link_status_enum_1 = require("../../../common/enums/network-link-status.enum");
const class_validator_1 = require("class-validator");
class UpdateNetworkLinkStatusDto {
    status;
}
exports.UpdateNetworkLinkStatusDto = UpdateNetworkLinkStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: network_link_status_enum_1.NetworkLinkStatus }),
    (0, class_validator_1.IsEnum)(network_link_status_enum_1.NetworkLinkStatus),
    __metadata("design:type", String)
], UpdateNetworkLinkStatusDto.prototype, "status", void 0);
//# sourceMappingURL=update-network-link-status.dto.js.map