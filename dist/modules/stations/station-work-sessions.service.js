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
var StationWorkSessionsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StationWorkSessionsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const account_status_enum_1 = require("../../common/enums/account-status.enum");
const station_work_session_status_enum_1 = require("../../common/enums/station-work-session-status.enum");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const pump_entity_1 = require("./entities/pump.entity");
const station_staff_assignment_entity_1 = require("./entities/station-staff-assignment.entity");
const station_work_session_entity_1 = require("./entities/station-work-session.entity");
const station_entity_1 = require("./entities/station.entity");
const user_entity_1 = require("../users/entities/user.entity");
let StationWorkSessionsService = class StationWorkSessionsService {
    static { StationWorkSessionsService_1 = this; }
    workSessionsRepository;
    stationAssignmentsRepository;
    stationsRepository;
    pumpsRepository;
    usersRepository;
    dataSource;
    static STALE_SESSION_HOURS = 18;
    constructor(workSessionsRepository, stationAssignmentsRepository, stationsRepository, pumpsRepository, usersRepository, dataSource) {
        this.workSessionsRepository = workSessionsRepository;
        this.stationAssignmentsRepository = stationAssignmentsRepository;
        this.stationsRepository = stationsRepository;
        this.pumpsRepository = pumpsRepository;
        this.usersRepository = usersRepository;
        this.dataSource = dataSource;
    }
    async startWorkSession(currentUser, dto) {
        if (currentUser.role !== user_role_enum_1.UserRole.CASHIER) {
            throw new common_1.NotFoundException('Active assignment not found');
        }
        const workSession = await this.dataSource.transaction(async (manager) => {
            const usersRepository = manager.getRepository(user_entity_1.User);
            const assignmentsRepository = manager.getRepository(station_staff_assignment_entity_1.StationStaffAssignment);
            const stationsRepository = manager.getRepository(station_entity_1.Station);
            const pumpsRepository = manager.getRepository(pump_entity_1.Pump);
            const workSessionsRepository = manager.getRepository(station_work_session_entity_1.StationWorkSession);
            const cashier = await usersRepository.findOne({ where: { id: currentUser.id } });
            if (!cashier || cashier.status !== account_status_enum_1.AccountStatus.ACTIVE) {
                throw new common_1.NotFoundException('Active assignment not found');
            }
            const activeAssignment = await assignmentsRepository.findOne({
                where: {
                    userId: currentUser.id,
                    stationId: dto.stationId,
                    isActive: true,
                },
            });
            if (!activeAssignment) {
                throw new common_1.NotFoundException('Active assignment not found');
            }
            const station = await stationsRepository.findOne({
                where: { id: dto.stationId },
            });
            if (!station || station.status !== account_status_enum_1.AccountStatus.ACTIVE) {
                throw new common_1.NotFoundException('Active assignment not found');
            }
            const pump = await pumpsRepository.findOne({
                where: {
                    id: dto.pumpId,
                    stationId: dto.stationId,
                    isActive: true,
                },
            });
            if (!pump) {
                throw new common_1.NotFoundException('Active assignment not found');
            }
            const openSession = await workSessionsRepository.findOne({
                where: {
                    userId: currentUser.id,
                    status: station_work_session_status_enum_1.StationWorkSessionStatus.OPEN,
                },
            });
            if (openSession) {
                throw new common_1.ConflictException('Cashier already has an open work session');
            }
            const openPumpSession = await workSessionsRepository.findOne({
                where: {
                    pumpId: dto.pumpId,
                    status: station_work_session_status_enum_1.StationWorkSessionStatus.OPEN,
                },
            });
            if (openPumpSession) {
                throw new common_1.ConflictException('Pump already has an open work session');
            }
            try {
                const created = await workSessionsRepository.save(workSessionsRepository.create({
                    stationId: dto.stationId,
                    pumpId: dto.pumpId,
                    userId: currentUser.id,
                    status: station_work_session_status_enum_1.StationWorkSessionStatus.OPEN,
                    openedAt: new Date(),
                    closedAt: null,
                }));
                return workSessionsRepository.findOne({
                    where: { id: created.id },
                    relations: { station: true, pump: true, user: true },
                });
            }
            catch (error) {
                if (this.isUniqueViolation(error)) {
                    const constraint = this.extractConstraintName(error);
                    if (constraint === 'uq_station_work_sessions_open_by_user') {
                        throw new common_1.ConflictException('Cashier already has an open work session');
                    }
                    if (constraint === 'uq_station_work_sessions_open_pump') {
                        throw new common_1.ConflictException('Pump already has an open work session');
                    }
                    throw new common_1.ConflictException('Open work session conflict');
                }
                throw error;
            }
        });
        if (!workSession) {
            throw new common_1.NotFoundException('Work session not found');
        }
        return this.toWorkSessionResponse(workSession);
    }
    async getCurrentWorkSession(currentUser) {
        if (currentUser.role !== user_role_enum_1.UserRole.CASHIER) {
            return { session: null, mustSelectPump: true };
        }
        const session = await this.workSessionsRepository.findOne({
            where: {
                userId: currentUser.id,
                status: station_work_session_status_enum_1.StationWorkSessionStatus.OPEN,
            },
            relations: { station: true, pump: true, user: true },
            order: { openedAt: 'DESC' },
        });
        return {
            session: session ? this.toWorkSessionResponse(session) : null,
            mustSelectPump: !session,
        };
    }
    async findOpenSessionForCashierOrFail(cashierId) {
        const session = await this.workSessionsRepository.findOne({
            where: {
                userId: cashierId,
                status: station_work_session_status_enum_1.StationWorkSessionStatus.OPEN,
            },
            relations: { station: true, pump: true, user: true },
            order: { openedAt: 'DESC' },
        });
        if (!session || session.user.role !== user_role_enum_1.UserRole.CASHIER) {
            throw new common_1.NotFoundException('No open work session found for cashier');
        }
        return this.toWorkSessionResponse(session);
    }
    async closeWorkSession(currentUser, sessionId) {
        if (currentUser.role !== user_role_enum_1.UserRole.CASHIER) {
            throw new common_1.NotFoundException('Work session not found');
        }
        const session = await this.workSessionsRepository.findOne({
            where: { id: sessionId, userId: currentUser.id },
            relations: { station: true, pump: true, user: true },
        });
        if (!session) {
            throw new common_1.NotFoundException('Work session not found');
        }
        if (session.status !== station_work_session_status_enum_1.StationWorkSessionStatus.OPEN) {
            throw new common_1.ConflictException('Work session is not open');
        }
        session.status = station_work_session_status_enum_1.StationWorkSessionStatus.CLOSED;
        session.closedAt = new Date();
        const saved = await this.workSessionsRepository.save(session);
        return this.toWorkSessionResponse(saved);
    }
    toWorkSessionResponse(session) {
        return {
            sessionId: session.id,
            status: session.status,
            openedAt: session.openedAt,
            closedAt: session.closedAt,
            isStale: this.isSessionStale(session.openedAt),
            station: {
                id: session.station.id,
                name: session.station.name,
                stationCode: session.station.stationCode,
            },
            pump: {
                id: session.pump.id,
                label: session.pump.label,
                pumpCode: session.pump.pumpCode,
                fuelType: session.pump.fuelType,
            },
            user: {
                id: session.user.id,
                firstName: session.user.firstName,
                lastName: session.user.lastName,
                role: session.user.role,
                status: session.user.status,
            },
        };
    }
    isUniqueViolation(error) {
        return (error instanceof typeorm_2.QueryFailedError &&
            error
                .driverError?.code === '23505');
    }
    extractConstraintName(error) {
        if (!(error instanceof typeorm_2.QueryFailedError)) {
            return undefined;
        }
        return error
            .driverError?.constraint;
    }
    isSessionStale(openedAt) {
        const staleThresholdMs = StationWorkSessionsService_1.STALE_SESSION_HOURS * 60 * 60 * 1000;
        return Date.now() - openedAt.getTime() > staleThresholdMs;
    }
};
exports.StationWorkSessionsService = StationWorkSessionsService;
exports.StationWorkSessionsService = StationWorkSessionsService = StationWorkSessionsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(station_work_session_entity_1.StationWorkSession)),
    __param(1, (0, typeorm_1.InjectRepository)(station_staff_assignment_entity_1.StationStaffAssignment)),
    __param(2, (0, typeorm_1.InjectRepository)(station_entity_1.Station)),
    __param(3, (0, typeorm_1.InjectRepository)(pump_entity_1.Pump)),
    __param(4, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], StationWorkSessionsService);
//# sourceMappingURL=station-work-sessions.service.js.map