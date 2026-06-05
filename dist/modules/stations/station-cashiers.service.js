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
exports.StationCashiersService = void 0;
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
let StationCashiersService = class StationCashiersService {
    stationsRepository;
    usersRepository;
    stationAssignmentsRepository;
    dataSource;
    constructor(stationsRepository, usersRepository, stationAssignmentsRepository, dataSource) {
        this.stationsRepository = stationsRepository;
        this.usersRepository = usersRepository;
        this.stationAssignmentsRepository = stationAssignmentsRepository;
        this.dataSource = dataSource;
    }
    async createStationCashier(currentUser, stationId, dto) {
        await this.assertCanManageStationStaff(currentUser, stationId);
        const normalizedPhone = (0, phone_util_1.normalizePhoneNumber)(dto.phone);
        const existingUser = await this.usersRepository.findOne({
            where: { phone: normalizedPhone },
        });
        if (existingUser) {
            throw new common_1.ConflictException('Phone already exists');
        }
        const assignment = await this.dataSource.transaction(async (manager) => {
            const stationsRepository = manager.getRepository(station_entity_1.Station);
            const usersRepository = manager.getRepository(user_entity_1.User);
            const assignmentsRepository = manager.getRepository(station_staff_assignment_entity_1.StationStaffAssignment);
            await this.assertCanManageStationStaffTx(currentUser, stationId, stationsRepository, assignmentsRepository);
            const duplicatePhone = await usersRepository.findOne({
                where: { phone: normalizedPhone },
            });
            if (duplicatePhone) {
                throw new common_1.ConflictException('Phone already exists');
            }
            const pinHash = await argon2.hash(dto.pin);
            const user = await usersRepository.save(usersRepository.create({
                firstName: dto.firstName.trim(),
                lastName: dto.lastName.trim(),
                phone: normalizedPhone,
                role: user_role_enum_1.UserRole.CASHIER,
                status: account_status_enum_1.AccountStatus.ACTIVE,
                pinHash,
                isPhoneVerified: true,
                qrCodeToken: null,
                referralCode: null,
                isTestAccount: false,
            }));
            const savedAssignment = await assignmentsRepository.save(assignmentsRepository.create({
                stationId,
                userId: user.id,
                isActive: true,
            }));
            return assignmentsRepository.findOne({
                where: { id: savedAssignment.id },
                relations: { station: true, user: true },
            });
        });
        if (!assignment) {
            throw new common_1.NotFoundException('Station cashier assignment not found');
        }
        return this.toStationCashierAssignmentResponse(assignment);
    }
    async findStationCashiers(currentUser, stationId, query) {
        await this.assertCanManageStationStaff(currentUser, stationId);
        const qb = this.stationAssignmentsRepository
            .createQueryBuilder('assignment')
            .leftJoinAndSelect('assignment.station', 'station')
            .leftJoinAndSelect('assignment.user', 'user')
            .where('assignment.stationId = :stationId', { stationId })
            .andWhere('user.role = :role', { role: user_role_enum_1.UserRole.CASHIER })
            .orderBy('assignment.createdAt', 'DESC');
        if (!query.includeInactive) {
            qb.andWhere('assignment.isActive = :isActive', { isActive: true });
        }
        qb.skip((query.page - 1) * query.limit).take(query.limit);
        const [rows, totalItems] = await qb.getManyAndCount();
        return (0, pagination_util_1.toPaginatedResponse)(rows.map((row) => this.toStationCashierAssignmentResponse(row)), query.page, query.limit, totalItems);
    }
    async updateStationCashierAssignmentStatus(currentUser, stationId, assignmentId, dto) {
        await this.assertCanManageStationStaff(currentUser, stationId);
        const assignment = await this.stationAssignmentsRepository.findOne({
            where: { id: assignmentId, stationId },
            relations: { station: true, user: true },
        });
        if (!assignment || assignment.user.role !== user_role_enum_1.UserRole.CASHIER) {
            throw new common_1.NotFoundException('Station cashier assignment not found');
        }
        assignment.isActive = dto.isActive;
        const saved = await this.stationAssignmentsRepository.save(assignment);
        return this.toStationCashierAssignmentResponse(saved);
    }
    async assertCanManageStationStaff(currentUser, stationId) {
        if (currentUser.role === user_role_enum_1.UserRole.STATION_OWNER) {
            const station = await this.stationsRepository.findOne({
                where: { id: stationId, ownerId: currentUser.id },
            });
            if (!station) {
                throw new common_1.NotFoundException('Station not found');
            }
            return station;
        }
        if (currentUser.role === user_role_enum_1.UserRole.STATION_MANAGER) {
            const assignment = await this.stationAssignmentsRepository.findOne({
                where: {
                    stationId,
                    userId: currentUser.id,
                    isActive: true,
                },
                relations: { station: true },
            });
            if (!assignment?.station) {
                throw new common_1.NotFoundException('Station not found');
            }
            return assignment.station;
        }
        throw new common_1.NotFoundException('Station not found');
    }
    async assertCanManageStationStaffTx(currentUser, stationId, stationsRepository, assignmentsRepository) {
        if (currentUser.role === user_role_enum_1.UserRole.STATION_OWNER) {
            const station = await stationsRepository.findOne({
                where: { id: stationId, ownerId: currentUser.id },
            });
            if (!station) {
                throw new common_1.NotFoundException('Station not found');
            }
            return;
        }
        if (currentUser.role === user_role_enum_1.UserRole.STATION_MANAGER) {
            const assignment = await assignmentsRepository.findOne({
                where: {
                    stationId,
                    userId: currentUser.id,
                    isActive: true,
                },
            });
            if (!assignment) {
                throw new common_1.NotFoundException('Station not found');
            }
            return;
        }
        throw new common_1.NotFoundException('Station not found');
    }
    toStationCashierAssignmentResponse(assignment) {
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
exports.StationCashiersService = StationCashiersService;
exports.StationCashiersService = StationCashiersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(station_entity_1.Station)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(station_staff_assignment_entity_1.StationStaffAssignment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], StationCashiersService);
//# sourceMappingURL=station-cashiers.service.js.map