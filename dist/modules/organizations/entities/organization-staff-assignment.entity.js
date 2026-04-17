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
exports.OrganizationStaffAssignment = void 0;
const base_entity_1 = require("../../../common/base/base.entity");
const user_entity_1 = require("../../users/entities/user.entity");
const typeorm_1 = require("typeorm");
const organization_entity_1 = require("./organization.entity");
let OrganizationStaffAssignment = class OrganizationStaffAssignment extends base_entity_1.AppBaseEntity {
    userId;
    organizationId;
    isActive;
    user;
    organization;
};
exports.OrganizationStaffAssignment = OrganizationStaffAssignment;
__decorate([
    (0, typeorm_1.Index)('idx_organization_staff_assignments_user_id', ['userId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'user_id' }),
    __metadata("design:type", String)
], OrganizationStaffAssignment.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Index)('idx_organization_staff_assignments_organization_id', [
        'organizationId',
    ]),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'organization_id' }),
    __metadata("design:type", String)
], OrganizationStaffAssignment.prototype, "organizationId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', name: 'is_active', default: true }),
    __metadata("design:type", Boolean)
], OrganizationStaffAssignment.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], OrganizationStaffAssignment.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => organization_entity_1.Organization, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'organization_id' }),
    __metadata("design:type", organization_entity_1.Organization)
], OrganizationStaffAssignment.prototype, "organization", void 0);
exports.OrganizationStaffAssignment = OrganizationStaffAssignment = __decorate([
    (0, typeorm_1.Entity)('organization_staff_assignments')
], OrganizationStaffAssignment);
//# sourceMappingURL=organization-staff-assignment.entity.js.map