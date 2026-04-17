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
exports.OrganizationLead = void 0;
const base_entity_1 = require("../../../common/base/base.entity");
const typeorm_1 = require("typeorm");
let OrganizationLead = class OrganizationLead extends base_entity_1.AppBaseEntity {
    organizationName;
    contactName;
    phone;
    email;
    fleetSize;
    status;
};
exports.OrganizationLead = OrganizationLead;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'organization_name', length: 150 }),
    __metadata("design:type", String)
], OrganizationLead.prototype, "organizationName", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'contact_name', length: 150 }),
    __metadata("design:type", String)
], OrganizationLead.prototype, "contactName", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 30 }),
    __metadata("design:type", String)
], OrganizationLead.prototype, "phone", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 150, nullable: true }),
    __metadata("design:type", Object)
], OrganizationLead.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', name: 'fleet_size', nullable: true }),
    __metadata("design:type", Object)
], OrganizationLead.prototype, "fleetSize", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 30, default: 'RECEIVED' }),
    __metadata("design:type", String)
], OrganizationLead.prototype, "status", void 0);
exports.OrganizationLead = OrganizationLead = __decorate([
    (0, typeorm_1.Entity)('organization_leads'),
    (0, typeorm_1.Index)('idx_organization_leads_status', ['status'])
], OrganizationLead);
//# sourceMappingURL=organization-lead.entity.js.map