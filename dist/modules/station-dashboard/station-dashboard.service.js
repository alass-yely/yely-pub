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
exports.StationDashboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const transaction_status_enum_1 = require("../../common/enums/transaction-status.enum");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const pagination_util_1 = require("../../common/utils/pagination.util");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const station_staff_assignment_entity_1 = require("../stations/entities/station-staff-assignment.entity");
const station_entity_1 = require("../stations/entities/station.entity");
let StationDashboardService = class StationDashboardService {
    stationsRepository;
    stationAssignmentsRepository;
    transactionsRepository;
    constructor(stationsRepository, stationAssignmentsRepository, transactionsRepository) {
        this.stationsRepository = stationsRepository;
        this.stationAssignmentsRepository = stationAssignmentsRepository;
        this.transactionsRepository = transactionsRepository;
    }
    async getMeOverview(userId, role) {
        const station = await this.resolveStationForUser(userId, role);
        const now = new Date();
        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(startOfDay);
        endOfDay.setDate(endOfDay.getDate() + 1);
        const [overviewRaw, todayRaw, activeStaff, activeDrivers, recentTransactions] = await Promise.all([
            this.transactionsRepository
                .createQueryBuilder('transaction')
                .select('COUNT(transaction.id)', 'totalTransactions')
                .addSelect(`SUM(CASE WHEN transaction.status = :confirmedStatus THEN 1 ELSE 0 END)`, 'confirmedTransactions')
                .addSelect(`COALESCE(SUM(CASE WHEN transaction.status = :confirmedStatus THEN transaction.liters ELSE 0 END), 0)`, 'totalLiters')
                .addSelect(`COALESCE(SUM(CASE WHEN transaction.status = :confirmedStatus THEN transaction.amount ELSE 0 END), 0)`, 'totalAmount')
                .addSelect(`COALESCE(SUM(CASE WHEN transaction.status = :confirmedStatus THEN transaction.cashbackAmount ELSE 0 END), 0)`, 'totalCashbackAmount')
                .where('transaction.stationId = :stationId', { stationId: station.id })
                .setParameter('confirmedStatus', transaction_status_enum_1.TransactionStatus.CONFIRMED)
                .getRawOne(),
            this.transactionsRepository
                .createQueryBuilder('transaction')
                .select('COUNT(transaction.id)', 'transactions')
                .addSelect('COALESCE(SUM(transaction.liters), 0)', 'liters')
                .addSelect('COALESCE(SUM(transaction.amount), 0)', 'amount')
                .addSelect('COALESCE(SUM(transaction.cashbackAmount), 0)', 'cashbackAmount')
                .where('transaction.stationId = :stationId', { stationId: station.id })
                .andWhere('transaction.status = :status', {
                status: transaction_status_enum_1.TransactionStatus.CONFIRMED,
            })
                .andWhere('transaction.confirmedAt >= :startOfDay', { startOfDay })
                .andWhere('transaction.confirmedAt < :endOfDay', { endOfDay })
                .getRawOne(),
            this.stationAssignmentsRepository.count({
                where: { stationId: station.id, isActive: true },
            }),
            this.transactionsRepository
                .createQueryBuilder('transaction')
                .select('COUNT(DISTINCT transaction.driverId)', 'count')
                .where('transaction.stationId = :stationId', { stationId: station.id })
                .andWhere('transaction.status = :status', {
                status: transaction_status_enum_1.TransactionStatus.CONFIRMED,
            })
                .getRawOne(),
            this.transactionsRepository
                .createQueryBuilder('transaction')
                .leftJoinAndSelect('transaction.driver', 'driver')
                .leftJoinAndSelect('transaction.organization', 'organization')
                .where('transaction.stationId = :stationId', { stationId: station.id })
                .andWhere('transaction.status = :status', {
                status: transaction_status_enum_1.TransactionStatus.CONFIRMED,
            })
                .orderBy('transaction.confirmedAt', 'DESC')
                .addOrderBy('transaction.createdAt', 'DESC')
                .take(10)
                .getMany(),
        ]);
        return {
            station: this.toStationMinimal(station),
            metrics: {
                totalTransactions: this.toCount(overviewRaw?.totalTransactions),
                confirmedTransactions: this.toCount(overviewRaw?.confirmedTransactions),
                totalLiters: this.toDecimal(overviewRaw?.totalLiters),
                totalAmount: this.toDecimal(overviewRaw?.totalAmount),
                totalCashbackAmount: this.toDecimal(overviewRaw?.totalCashbackAmount),
                activeStaff,
                activeDrivers: this.toCount(activeDrivers?.count),
            },
            today: {
                transactions: this.toCount(todayRaw?.transactions),
                liters: this.toDecimal(todayRaw?.liters),
                amount: this.toDecimal(todayRaw?.amount),
                cashbackAmount: this.toDecimal(todayRaw?.cashbackAmount),
            },
            recentTransactions: recentTransactions.map((transaction) => this.toTransactionSummary(transaction)),
        };
    }
    async getMeTransactions(userId, role, query) {
        const station = await this.resolveStationForUser(userId, role);
        const qb = this.transactionsRepository
            .createQueryBuilder('transaction')
            .leftJoinAndSelect('transaction.driver', 'driver')
            .leftJoinAndSelect('transaction.organization', 'organization')
            .where('transaction.stationId = :stationId', { stationId: station.id })
            .andWhere('transaction.status = :status', {
            status: transaction_status_enum_1.TransactionStatus.CONFIRMED,
        })
            .orderBy('transaction.confirmedAt', 'DESC')
            .addOrderBy('transaction.createdAt', 'DESC');
        if (query.dateFrom) {
            qb.andWhere('COALESCE(transaction.confirmedAt, transaction.createdAt) >= :dateFrom', { dateFrom: this.startOfDay(query.dateFrom) });
        }
        if (query.dateTo) {
            qb.andWhere('COALESCE(transaction.confirmedAt, transaction.createdAt) <= :dateTo', { dateTo: this.endOfDay(query.dateTo) });
        }
        qb.skip((query.page - 1) * query.limit).take(query.limit);
        const [transactions, totalItems] = await qb.getManyAndCount();
        const data = transactions.map((transaction) => this.toTransactionSummary(transaction));
        return (0, pagination_util_1.toPaginatedResponse)(data, query.page, query.limit, totalItems);
    }
    async getMeStaff(userId, role, page, limit) {
        const station = await this.resolveStationForUser(userId, role);
        const qb = this.stationAssignmentsRepository
            .createQueryBuilder('assignment')
            .leftJoinAndSelect('assignment.user', 'user')
            .where('assignment.stationId = :stationId', { stationId: station.id })
            .andWhere('assignment.isActive = :isActive', { isActive: true })
            .orderBy('assignment.createdAt', 'DESC')
            .skip((page - 1) * limit)
            .take(limit);
        const [assignments, totalItems] = await qb.getManyAndCount();
        const data = assignments.map((assignment) => this.toStaffSummary(assignment));
        return (0, pagination_util_1.toPaginatedResponse)(data, page, limit, totalItems);
    }
    async getMeDrivers(userId, role, page, limit) {
        const station = await this.resolveStationForUser(userId, role);
        const driversQb = this.transactionsRepository
            .createQueryBuilder('transaction')
            .innerJoin('transaction.driver', 'driver')
            .select('driver.id', 'id')
            .addSelect('driver.firstName', 'firstName')
            .addSelect('driver.lastName', 'lastName')
            .addSelect('driver.phone', 'phone')
            .addSelect('driver.status', 'status')
            .addSelect('MAX(COALESCE(transaction.confirmedAt, transaction.createdAt))', 'lastTransactionAt')
            .where('transaction.stationId = :stationId', { stationId: station.id })
            .andWhere('transaction.status = :status', {
            status: transaction_status_enum_1.TransactionStatus.CONFIRMED,
        })
            .groupBy('driver.id')
            .addGroupBy('driver.firstName')
            .addGroupBy('driver.lastName')
            .addGroupBy('driver.phone')
            .addGroupBy('driver.status')
            .orderBy('lastTransactionAt', 'DESC')
            .offset((page - 1) * limit)
            .limit(limit);
        const [rawDrivers, rawCount] = await Promise.all([
            driversQb.getRawMany(),
            this.transactionsRepository
                .createQueryBuilder('transaction')
                .select('COUNT(DISTINCT transaction.driverId)', 'count')
                .where('transaction.stationId = :stationId', { stationId: station.id })
                .andWhere('transaction.status = :status', {
                status: transaction_status_enum_1.TransactionStatus.CONFIRMED,
            })
                .getRawOne(),
        ]);
        const data = rawDrivers.map((driver) => ({
            id: driver.id,
            firstName: driver.firstName,
            lastName: driver.lastName,
            phone: driver.phone,
            status: driver.status,
            lastTransactionAt: this.toDate(driver.lastTransactionAt),
        }));
        return (0, pagination_util_1.toPaginatedResponse)(data, page, limit, this.toCount(rawCount?.count));
    }
    async resolveStationForUser(userId, role) {
        if (role === user_role_enum_1.UserRole.STATION_OWNER) {
            const station = await this.stationsRepository.findOne({
                where: { ownerId: userId },
                relations: { brand: true },
            });
            if (!station) {
                throw new common_1.NotFoundException('Station not found for owner');
            }
            return station;
        }
        if (role === user_role_enum_1.UserRole.STATION_MANAGER) {
            const assignment = await this.stationAssignmentsRepository.findOne({
                where: { userId, isActive: true },
                relations: { station: { brand: true } },
                order: { createdAt: 'DESC' },
            });
            if (!assignment?.station) {
                throw new common_1.NotFoundException('Station not found for manager');
            }
            return assignment.station;
        }
        if (role === user_role_enum_1.UserRole.YELY_ADMIN) {
            const ownedStation = await this.stationsRepository.findOne({
                where: { ownerId: userId },
                relations: { brand: true },
            });
            if (ownedStation) {
                return ownedStation;
            }
            const assignment = await this.stationAssignmentsRepository.findOne({
                where: { userId, isActive: true },
                relations: { station: { brand: true } },
                order: { createdAt: 'DESC' },
            });
            if (assignment?.station) {
                return assignment.station;
            }
            throw new common_1.BadRequestException('No station context available for YELY_ADMIN on /me scope. Use a station-scoped endpoint instead.');
        }
        throw new common_1.ForbiddenException('Role is not allowed for station dashboard');
    }
    toStationMinimal(station) {
        return {
            id: station.id,
            name: station.name,
            stationCode: station.stationCode,
            status: station.status,
            brand: station.brand
                ? {
                    id: station.brand.id,
                    name: station.brand.name,
                    code: station.brand.code,
                    cashbackRatePerLiter: station.brand.cashbackRatePerLiter,
                    isActive: station.brand.isActive,
                }
                : null,
        };
    }
    toTransactionSummary(transaction) {
        return {
            id: transaction.id,
            reference: transaction.reference,
            liters: transaction.liters,
            amount: transaction.amount,
            cashbackAmount: transaction.cashbackAmount,
            fuelType: transaction.fuelType,
            status: transaction.status,
            confirmedAt: transaction.confirmedAt,
            driver: {
                id: transaction.driver.id,
                firstName: transaction.driver.firstName,
                lastName: transaction.driver.lastName,
                phone: transaction.driver.phone,
            },
            organization: transaction.organization
                ? {
                    id: transaction.organization.id,
                    name: transaction.organization.name,
                    affiliationCode: transaction.organization.affiliationCode,
                    status: transaction.organization.status,
                }
                : null,
        };
    }
    toStaffSummary(assignment) {
        return {
            assignmentId: assignment.id,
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
    startOfDay(value) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            throw new common_1.BadRequestException('Invalid dateFrom value');
        }
        date.setHours(0, 0, 0, 0);
        return date;
    }
    endOfDay(value) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            throw new common_1.BadRequestException('Invalid dateTo value');
        }
        date.setHours(23, 59, 59, 999);
        return date;
    }
    toCount(value) {
        if (!value) {
            return 0;
        }
        return Number(value);
    }
    toDecimal(value) {
        return value ?? '0';
    }
    toDate(value) {
        if (!value) {
            return null;
        }
        if (value instanceof Date) {
            return value;
        }
        const parsed = new Date(value);
        if (Number.isNaN(parsed.getTime())) {
            return null;
        }
        return parsed;
    }
};
exports.StationDashboardService = StationDashboardService;
exports.StationDashboardService = StationDashboardService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(station_entity_1.Station)),
    __param(1, (0, typeorm_1.InjectRepository)(station_staff_assignment_entity_1.StationStaffAssignment)),
    __param(2, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], StationDashboardService);
//# sourceMappingURL=station-dashboard.service.js.map