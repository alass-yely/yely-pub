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
exports.StaffService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const organization_entity_1 = require("../organizations/entities/organization.entity");
const organization_staff_assignment_entity_1 = require("../organizations/entities/organization-staff-assignment.entity");
const station_entity_1 = require("../stations/entities/station.entity");
const station_staff_assignment_entity_1 = require("../stations/entities/station-staff-assignment.entity");
const users_service_1 = require("../users/users.service");
let StaffService = class StaffService {
    stationAssignmentsRepository;
    organizationAssignmentsRepository;
    stationsRepository;
    organizationsRepository;
    usersService;
    constructor(stationAssignmentsRepository, organizationAssignmentsRepository, stationsRepository, organizationsRepository, usersService) {
        this.stationAssignmentsRepository = stationAssignmentsRepository;
        this.organizationAssignmentsRepository = organizationAssignmentsRepository;
        this.stationsRepository = stationsRepository;
        this.organizationsRepository = organizationsRepository;
        this.usersService = usersService;
    }
    async assignUserToStation(dto) {
        const user = await this.usersService.findById(dto.userId);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (![user_role_enum_1.UserRole.CASHIER, user_role_enum_1.UserRole.STATION_MANAGER].includes(user.role)) {
            throw new common_1.BadRequestException('User role is not allowed for station assignment');
        }
        const station = await this.stationsRepository.findOne({
            where: { id: dto.stationId },
        });
        if (!station) {
            throw new common_1.NotFoundException('Station not found');
        }
        const existingAssignment = await this.stationAssignmentsRepository.findOne({
            where: { userId: dto.userId, stationId: dto.stationId },
            relations: { station: true, user: true },
        });
        if (existingAssignment) {
            if (existingAssignment.isActive) {
                throw new common_1.ConflictException('Station assignment already exists');
            }
            existingAssignment.isActive = true;
            const reactivated = await this.stationAssignmentsRepository.save(existingAssignment);
            return this.toStationAssignmentResponse(reactivated);
        }
        const assignment = this.stationAssignmentsRepository.create({
            userId: dto.userId,
            stationId: dto.stationId,
            isActive: true,
        });
        await this.stationAssignmentsRepository.save(assignment);
        const saved = await this.stationAssignmentsRepository.findOne({
            where: { id: assignment.id },
            relations: { station: true, user: true },
        });
        if (!saved) {
            throw new common_1.NotFoundException('Station assignment not found');
        }
        return this.toStationAssignmentResponse(saved);
    }
    async assignUserToOrganization(dto) {
        const user = await this.usersService.findById(dto.userId);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (user.role !== user_role_enum_1.UserRole.ORG_MANAGER) {
            throw new common_1.BadRequestException('User role is not allowed for organization assignment');
        }
        const organization = await this.organizationsRepository.findOne({
            where: { id: dto.organizationId },
        });
        if (!organization) {
            throw new common_1.NotFoundException('Organization not found');
        }
        const existingAssignment = await this.organizationAssignmentsRepository.findOne({
            where: { userId: dto.userId, organizationId: dto.organizationId },
            relations: { organization: true, user: true },
        });
        if (existingAssignment) {
            if (existingAssignment.isActive) {
                throw new common_1.ConflictException('Organization assignment already exists');
            }
            existingAssignment.isActive = true;
            const reactivated = await this.organizationAssignmentsRepository.save(existingAssignment);
            return this.toOrganizationAssignmentResponse(reactivated);
        }
        const assignment = this.organizationAssignmentsRepository.create({
            userId: dto.userId,
            organizationId: dto.organizationId,
            isActive: true,
        });
        await this.organizationAssignmentsRepository.save(assignment);
        const saved = await this.organizationAssignmentsRepository.findOne({
            where: { id: assignment.id },
            relations: { organization: true, user: true },
        });
        if (!saved) {
            throw new common_1.NotFoundException('Organization assignment not found');
        }
        return this.toOrganizationAssignmentResponse(saved);
    }
    async listStationAssignments(stationId) {
        const where = stationId ? { stationId } : {};
        const assignments = await this.stationAssignmentsRepository.find({
            where,
            relations: { station: true, user: true },
            order: { createdAt: 'DESC' },
        });
        return assignments.map((assignment) => this.toStationAssignmentResponse(assignment));
    }
    async listOrganizationAssignments(organizationId) {
        const where = organizationId ? { organizationId } : {};
        const assignments = await this.organizationAssignmentsRepository.find({
            where,
            relations: { organization: true, user: true },
            order: { createdAt: 'DESC' },
        });
        return assignments.map((assignment) => this.toOrganizationAssignmentResponse(assignment));
    }
    async activateStationAssignment(id) {
        return this.setStationAssignmentActive(id, true);
    }
    async deactivateStationAssignment(id) {
        return this.setStationAssignmentActive(id, false);
    }
    async activateOrganizationAssignment(id) {
        return this.setOrganizationAssignmentActive(id, true);
    }
    async deactivateOrganizationAssignment(id) {
        return this.setOrganizationAssignmentActive(id, false);
    }
    async setStationAssignmentActive(id, isActive) {
        const assignment = await this.stationAssignmentsRepository.findOne({
            where: { id },
            relations: { station: true, user: true },
        });
        if (!assignment) {
            throw new common_1.NotFoundException('Station assignment not found');
        }
        assignment.isActive = isActive;
        const saved = await this.stationAssignmentsRepository.save(assignment);
        return this.toStationAssignmentResponse(saved);
    }
    async setOrganizationAssignmentActive(id, isActive) {
        const assignment = await this.organizationAssignmentsRepository.findOne({
            where: { id },
            relations: { organization: true, user: true },
        });
        if (!assignment) {
            throw new common_1.NotFoundException('Organization assignment not found');
        }
        assignment.isActive = isActive;
        const saved = await this.organizationAssignmentsRepository.save(assignment);
        return this.toOrganizationAssignmentResponse(saved);
    }
    toStationAssignmentResponse(assignment) {
        return {
            id: assignment.id,
            isActive: assignment.isActive,
            station: {
                id: assignment.station.id,
                name: assignment.station.name,
                stationCode: assignment.station.stationCode,
                status: assignment.station.status,
            },
            user: {
                id: assignment.user.id,
                firstName: assignment.user.firstName,
                lastName: assignment.user.lastName,
                phone: assignment.user.phone,
                role: assignment.user.role,
                status: assignment.user.status,
            },
            createdAt: assignment.createdAt,
            updatedAt: assignment.updatedAt,
        };
    }
    toOrganizationAssignmentResponse(assignment) {
        return {
            id: assignment.id,
            isActive: assignment.isActive,
            organization: {
                id: assignment.organization.id,
                name: assignment.organization.name,
                affiliationCode: assignment.organization.affiliationCode,
                status: assignment.organization.status,
            },
            user: {
                id: assignment.user.id,
                firstName: assignment.user.firstName,
                lastName: assignment.user.lastName,
                phone: assignment.user.phone,
                role: assignment.user.role,
                status: assignment.user.status,
            },
            createdAt: assignment.createdAt,
            updatedAt: assignment.updatedAt,
        };
    }
};
exports.StaffService = StaffService;
exports.StaffService = StaffService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(station_staff_assignment_entity_1.StationStaffAssignment)),
    __param(1, (0, typeorm_1.InjectRepository)(organization_staff_assignment_entity_1.OrganizationStaffAssignment)),
    __param(2, (0, typeorm_1.InjectRepository)(station_entity_1.Station)),
    __param(3, (0, typeorm_1.InjectRepository)(organization_entity_1.Organization)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        users_service_1.UsersService])
], StaffService);
//# sourceMappingURL=staff.service.js.map