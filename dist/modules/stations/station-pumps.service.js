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
exports.StationPumpsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const pump_util_1 = require("../../common/utils/pump.util");
const pagination_util_1 = require("../../common/utils/pagination.util");
const pump_entity_1 = require("./entities/pump.entity");
const station_staff_assignment_entity_1 = require("./entities/station-staff-assignment.entity");
const station_entity_1 = require("./entities/station.entity");
let StationPumpsService = class StationPumpsService {
    pumpsRepository;
    stationsRepository;
    stationAssignmentsRepository;
    constructor(pumpsRepository, stationsRepository, stationAssignmentsRepository) {
        this.pumpsRepository = pumpsRepository;
        this.stationsRepository = stationsRepository;
        this.stationAssignmentsRepository = stationAssignmentsRepository;
    }
    async createPump(currentUser, stationId, dto) {
        const station = await this.assertCanManageStationPumps(currentUser, stationId);
        const normalizedPumpCode = (0, pump_util_1.normalizePumpCode)(dto.pumpCode);
        const existing = await this.pumpsRepository.findOne({
            where: { stationId, pumpCode: normalizedPumpCode },
        });
        if (existing) {
            throw new common_1.ConflictException('Pump code already exists for this station');
        }
        try {
            const pump = await this.pumpsRepository.save(this.pumpsRepository.create({
                stationId,
                label: dto.label,
                pumpCode: normalizedPumpCode,
                fuelType: dto.fuelType ?? null,
                isActive: true,
            }));
            return this.toPumpResponse({ ...pump, station });
        }
        catch (error) {
            if (this.isUniqueViolation(error)) {
                throw new common_1.ConflictException('Pump code already exists for this station');
            }
            throw error;
        }
    }
    async findPumps(currentUser, stationId, query) {
        await this.assertCanAccessStationPumps(currentUser, stationId);
        const qb = this.pumpsRepository
            .createQueryBuilder('pump')
            .leftJoinAndSelect('pump.station', 'station')
            .where('pump.stationId = :stationId', { stationId })
            .orderBy('pump.pumpCode', 'ASC')
            .addOrderBy('pump.createdAt', 'ASC');
        const includeInactive = currentUser.role === user_role_enum_1.UserRole.CASHIER ? false : query.includeInactive;
        if (!includeInactive) {
            qb.andWhere('pump.isActive = :isActive', { isActive: true });
        }
        qb.skip((query.page - 1) * query.limit).take(query.limit);
        const [pumps, totalItems] = await qb.getManyAndCount();
        return (0, pagination_util_1.toPaginatedResponse)(pumps.map((pump) => this.toPumpResponse(pump)), query.page, query.limit, totalItems);
    }
    async findPumpById(currentUser, stationId, pumpId) {
        const pump = await this.findScopedPumpOrFail(currentUser, stationId, pumpId);
        return this.toPumpResponse(pump);
    }
    async updatePump(currentUser, stationId, pumpId, dto) {
        const pump = await this.findScopedPumpOrFail(currentUser, stationId, pumpId);
        if (dto.pumpCode) {
            const normalizedPumpCode = (0, pump_util_1.normalizePumpCode)(dto.pumpCode);
            if (normalizedPumpCode !== pump.pumpCode) {
                const duplicate = await this.pumpsRepository
                    .createQueryBuilder('pump')
                    .where('pump.stationId = :stationId', { stationId })
                    .andWhere('pump.pumpCode = :pumpCode', { pumpCode: normalizedPumpCode })
                    .andWhere('pump.id != :pumpId', { pumpId })
                    .getOne();
                if (duplicate) {
                    throw new common_1.ConflictException('Pump code already exists for this station');
                }
                pump.pumpCode = normalizedPumpCode;
            }
        }
        if (dto.label !== undefined) {
            pump.label = dto.label;
        }
        if (dto.fuelType !== undefined) {
            pump.fuelType = dto.fuelType;
        }
        try {
            const saved = await this.pumpsRepository.save(pump);
            return this.toPumpResponse(saved);
        }
        catch (error) {
            if (this.isUniqueViolation(error)) {
                throw new common_1.ConflictException('Pump code already exists for this station');
            }
            throw error;
        }
    }
    async updatePumpStatus(currentUser, stationId, pumpId, dto) {
        const pump = await this.findScopedPumpOrFail(currentUser, stationId, pumpId);
        pump.isActive = dto.isActive;
        const saved = await this.pumpsRepository.save(pump);
        return this.toPumpResponse(saved);
    }
    async assertCanManageStationPumps(currentUser, stationId) {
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
                    userId: currentUser.id,
                    stationId,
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
    async assertCanAccessStationPumps(currentUser, stationId) {
        if (currentUser.role === user_role_enum_1.UserRole.STATION_OWNER ||
            currentUser.role === user_role_enum_1.UserRole.STATION_MANAGER) {
            return this.assertCanManageStationPumps(currentUser, stationId);
        }
        if (currentUser.role === user_role_enum_1.UserRole.CASHIER) {
            const assignment = await this.stationAssignmentsRepository.findOne({
                where: {
                    userId: currentUser.id,
                    stationId,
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
    async findScopedPumpOrFail(currentUser, stationId, pumpId) {
        await this.assertCanManageStationPumps(currentUser, stationId);
        const pump = await this.pumpsRepository.findOne({
            where: { id: pumpId, stationId },
            relations: { station: true },
        });
        if (!pump) {
            throw new common_1.NotFoundException('Pump not found');
        }
        return pump;
    }
    toPumpResponse(pump) {
        return {
            id: pump.id,
            stationId: pump.stationId,
            station: {
                id: pump.station.id,
                name: pump.station.name,
                stationCode: pump.station.stationCode,
            },
            label: pump.label,
            pumpCode: pump.pumpCode,
            fuelType: pump.fuelType,
            isActive: pump.isActive,
            createdAt: pump.createdAt,
            updatedAt: pump.updatedAt,
        };
    }
    isUniqueViolation(error) {
        return (error instanceof typeorm_2.QueryFailedError &&
            error
                .driverError?.code === '23505');
    }
};
exports.StationPumpsService = StationPumpsService;
exports.StationPumpsService = StationPumpsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(pump_entity_1.Pump)),
    __param(1, (0, typeorm_1.InjectRepository)(station_entity_1.Station)),
    __param(2, (0, typeorm_1.InjectRepository)(station_staff_assignment_entity_1.StationStaffAssignment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], StationPumpsService);
//# sourceMappingURL=station-pumps.service.js.map