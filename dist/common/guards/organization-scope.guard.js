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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrganizationScopeGuard = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_role_enum_1 = require("../enums/user-role.enum");
const organization_staff_assignment_entity_1 = require("../../modules/organizations/entities/organization-staff-assignment.entity");
const organization_entity_1 = require("../../modules/organizations/entities/organization.entity");
let OrganizationScopeGuard = class OrganizationScopeGuard {
    organizationsRepository;
    organizationAssignmentsRepository;
    constructor(organizationsRepository, organizationAssignmentsRepository) {
        this.organizationsRepository = organizationsRepository;
        this.organizationAssignmentsRepository = organizationAssignmentsRepository;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user) {
            return true;
        }
        if (user.role === user_role_enum_1.UserRole.YELY_ADMIN) {
            return true;
        }
        const organizationId = this.resolveOrganizationId(request.params);
        if (!organizationId) {
            throw new common_1.ForbiddenException('Organization scope parameter is missing');
        }
        const organization = await this.organizationsRepository.findOne({
            where: { id: organizationId },
        });
        if (!organization) {
            throw new common_1.NotFoundException('Organization not found');
        }
        if (user.role === user_role_enum_1.UserRole.ORG_OWNER) {
            if (organization.ownerId === user.id) {
                return true;
            }
            throw new common_1.ForbiddenException('Out of organization scope');
        }
        if (user.role === user_role_enum_1.UserRole.ORG_MANAGER) {
            const assignment = await this.organizationAssignmentsRepository.findOne({
                where: {
                    userId: user.id,
                    organizationId,
                    isActive: true,
                },
            });
            if (assignment) {
                return true;
            }
            throw new common_1.ForbiddenException('Out of organization scope');
        }
        throw new common_1.ForbiddenException('Role is not allowed for organization scope');
    }
    resolveOrganizationId(params) {
        if (!params) {
            return null;
        }
        return params.organizationId ?? params.id ?? null;
    }
};
exports.OrganizationScopeGuard = OrganizationScopeGuard;
exports.OrganizationScopeGuard = OrganizationScopeGuard = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(organization_entity_1.Organization)),
    __param(1, (0, typeorm_1.InjectRepository)(organization_staff_assignment_entity_1.OrganizationStaffAssignment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], OrganizationScopeGuard);
//# sourceMappingURL=organization-scope.guard.js.map