"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StationManagersService = void 0;
const argon2 = __importStar(require("argon2"));
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const account_status_enum_1 = require("../../common/enums/account-status.enum");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const phone_util_1 = require("../../common/utils/phone.util");
const pagination_util_1 = require("../../common/utils/pagination.util");
const user_entity_1 = require("../users/entities/user.entity");
const station_staff_assignment_entity_1 = require("./entities/station-staff-assignment.entity");
const station_entity_1 = require("./entities/station.entity");
let StationManagersService = class StationManagersService {
    stationsRepository;
    usersRepository;
    stationStaffAssignmentsRepository;
    dataSource;
    constructor(stationsRepository, usersRepository, stationStaffAssignmentsRepository, dataSource) {
        this.stationsRepository = stationsRepository;
        this.usersRepository = usersRepository;
        this.stationStaffAssignmentsRepository = stationStaffAssignmentsRepository;
        this.dataSource = dataSource;
    }
    async createStationManager(ownerId, stationId, dto) {
        await this.findOwnedStationOrFail(ownerId, stationId);
        const normalizedPhone = (0, phone_util_1.normalizePhoneNumber)(dto.phone);
        const existingUser = await this.usersRepository.findOne({
            where: { phone: normalizedPhone },
        });
        if (existingUser) {
            throw new common_1.ConflictException('Phone already exists');
        }
        const assignmentWithRelations = await this.dataSource.transaction(async (manager) => {
            const stationsRepository = manager.getRepository(station_entity_1.Station);
            const usersRepository = manager.getRepository(user_entity_1.User);
            const assignmentsRepository = manager.getRepository(station_staff_assignment_entity_1.StationStaffAssignment);
            const ownedStation = await stationsRepository.findOne({
                where: { id: stationId, ownerId },
            });
            if (!ownedStation) {
                throw new common_1.NotFoundException('Station not found');
            }
            const duplicateUser = await usersRepository.findOne({
                where: { phone: normalizedPhone },
            });
            if (duplicateUser) {
                throw new common_1.ConflictException('Phone already exists');
            }
            const pinHash = await argon2.hash(dto.pin);
            const user = await usersRepository.save(usersRepository.create({
                firstName: dto.firstName.trim(),
                lastName: dto.lastName.trim(),
                phone: normalizedPhone,
                pinHash,
                role: user_role_enum_1.UserRole.STATION_MANAGER,
                status: account_status_enum_1.AccountStatus.ACTIVE,
                isPhoneVerified: true,
                qrCodeToken: null,
                referralCode: null,
                isTestAccount: false,
            }));
            const assignment = await assignmentsRepository.save(assignmentsRepository.create({
                stationId: ownedStation.id,
                userId: user.id,
                isActive: true,
            }));
            return assignmentsRepository.findOne({
                where: { id: assignment.id },
                relations: { station: true, user: true },
            });
        });
        if (!assignmentWithRelations) {
            throw new common_1.NotFoundException('Station manager assignment not found');
        }
        return this.toStationManagerAssignmentResponse(assignmentWithRelations);
    }
    async findStationManagers(ownerId, stationId, query) {
        await this.findOwnedStationOrFail(ownerId, stationId);
        const qb = this.stationStaffAssignmentsRepository
            .createQueryBuilder('assignment')
            .leftJoinAndSelect('assignment.station', 'station')
            .leftJoinAndSelect('assignment.user', 'user')
            .where('assignment.stationId = :stationId', { stationId })
            .andWhere('user.role = :role', { role: user_role_enum_1.UserRole.STATION_MANAGER })
            .orderBy('assignment.createdAt', 'DESC');
        if (!query.includeInactive) {
            qb.andWhere('assignment.isActive = :isActive', { isActive: true });
        }
        qb.skip((query.page - 1) * query.limit).take(query.limit);
        const [assignments, totalItems] = await qb.getManyAndCount();
        return (0, pagination_util_1.toPaginatedResponse)(assignments.map((assignment) => this.toStationManagerAssignmentResponse(assignment)), query.page, query.limit, totalItems);
    }
    async updateStationManagerAssignmentStatus(ownerId, stationId, assignmentId, dto) {
        await this.findOwnedStationOrFail(ownerId, stationId);
        const assignment = await this.stationStaffAssignmentsRepository.findOne({
            where: { id: assignmentId, stationId },
            relations: { station: true, user: true },
        });
        if (!assignment || assignment.user.role !== user_role_enum_1.UserRole.STATION_MANAGER) {
            throw new common_1.NotFoundException('Station manager assignment not found');
        }
        assignment.isActive = dto.isActive;
        const savedAssignment = await this.stationStaffAssignmentsRepository.save(assignment);
        return this.toStationManagerAssignmentResponse(savedAssignment);
    }
    async findOwnedStationOrFail(ownerId, stationId) {
        const station = await this.stationsRepository.findOne({
            where: { id: stationId, ownerId },
        });
        if (!station) {
            throw new common_1.NotFoundException('Station not found');
        }
        return station;
    }
    toStationManagerAssignmentResponse(assignment) {
        return {
            assignmentId: assignment.id,
            station: {
                id: assignment.station.id,
                name: assignment.station.name,
                stationCode: assignment.station.stationCode,
            },
            user: {
                id: assignment.user.id,
                firstName: assignment.user.firstName,
                lastName: assignment.user.lastName,
                phone: assignment.user.phone,
                role: assignment.user.role,
                status: assignment.user.status,
            },
            isActive: assignment.isActive,
            createdAt: assignment.createdAt,
        };
    }
};
exports.StationManagersService = StationManagersService;
exports.StationManagersService = StationManagersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(station_entity_1.Station)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(station_staff_assignment_entity_1.StationStaffAssignment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], StationManagersService);
//# sourceMappingURL=station-managers.service.js.map