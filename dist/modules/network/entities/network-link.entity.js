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
exports.NetworkLink = void 0;
const base_entity_1 = require("../../../common/base/base.entity");
const network_link_status_enum_1 = require("../../../common/enums/network-link-status.enum");
const network_link_type_enum_1 = require("../../../common/enums/network-link-type.enum");
const organization_entity_1 = require("../../organizations/entities/organization.entity");
const user_entity_1 = require("../../users/entities/user.entity");
const typeorm_1 = require("typeorm");
let NetworkLink = class NetworkLink extends base_entity_1.AppBaseEntity {
    type;
    status;
    sourceUserId;
    sourceOrganizationId;
    targetDriverId;
    codeUsed;
    sourceUser;
    sourceOrganization;
    targetDriver;
};
exports.NetworkLink = NetworkLink;
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: network_link_type_enum_1.NetworkLinkType }),
    __metadata("design:type", String)
], NetworkLink.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: network_link_status_enum_1.NetworkLinkStatus,
        default: network_link_status_enum_1.NetworkLinkStatus.PENDING,
    }),
    __metadata("design:type", String)
], NetworkLink.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Index)('idx_network_links_source_user_id', ['sourceUserId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'source_user_id', nullable: true }),
    __metadata("design:type", Object)
], NetworkLink.prototype, "sourceUserId", void 0);
__decorate([
    (0, typeorm_1.Index)('idx_network_links_source_organization_id', ['sourceOrganizationId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'source_organization_id', nullable: true }),
    __metadata("design:type", Object)
], NetworkLink.prototype, "sourceOrganizationId", void 0);
__decorate([
    (0, typeorm_1.Index)('idx_network_links_target_driver_id', ['targetDriverId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'target_driver_id' }),
    __metadata("design:type", String)
], NetworkLink.prototype, "targetDriverId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'code_used', length: 50 }),
    __metadata("design:type", String)
], NetworkLink.prototype, "codeUsed", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'source_user_id' }),
    __metadata("design:type", Object)
], NetworkLink.prototype, "sourceUser", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => organization_entity_1.Organization, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'source_organization_id' }),
    __metadata("design:type", Object)
], NetworkLink.prototype, "sourceOrganization", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'target_driver_id' }),
    __metadata("design:type", user_entity_1.User)
], NetworkLink.prototype, "targetDriver", void 0);
exports.NetworkLink = NetworkLink = __decorate([
    (0, typeorm_1.Entity)('network_links'),
    (0, typeorm_1.Index)('idx_network_links_type', ['type']),
    (0, typeorm_1.Index)('idx_network_links_status', ['status'])
], NetworkLink);
//# sourceMappingURL=network-link.entity.js.map