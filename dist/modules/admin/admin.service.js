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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const account_status_enum_1 = require("../../common/enums/account-status.enum");
const transaction_status_enum_1 = require("../../common/enums/transaction-status.enum");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const organization_entity_1 = require("../organizations/entities/organization.entity");
const station_brand_entity_1 = require("../station-brands/entities/station-brand.entity");
const station_entity_1 = require("../stations/entities/station.entity");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const user_entity_1 = require("../users/entities/user.entity");
let AdminService = class AdminService {
    usersRepository;
    transactionsRepository;
    stationsRepository;
    stationBrandsRepository;
    organizationsRepository;
    constructor(usersRepository, transactionsRepository, stationsRepository, stationBrandsRepository, organizationsRepository) {
        this.usersRepository = usersRepository;
        this.transactionsRepository = transactionsRepository;
        this.stationsRepository = stationsRepository;
        this.stationBrandsRepository = stationBrandsRepository;
        this.organizationsRepository = organizationsRepository;
    }
    async getDashboard() {
        const [users, transactions, stations, organizations] = await Promise.all([
            this.getUsersSummary(),
            this.getTransactionsSummary(),
            this.getStationsSummary(),
            this.getOrganizationsSummary(),
        ]);
        return {
            users,
            transactions,
            stations,
            organizations,
        };
    }
    async getUsersSummary() {
        const { startOfDay, endOfDay } = this.getTodayRange();
        const [totalUsers, roleRows, statusRows, newUsersToday, newDriversToday] = await Promise.all([
            this.usersRepository.count(),
            this.usersRepository
                .createQueryBuilder('user')
                .select('user.role', 'role')
                .addSelect('COUNT(user.id)', 'count')
                .groupBy('user.role')
                .getRawMany(),
            this.usersRepository
                .createQueryBuilder('user')
                .select('user.status', 'status')
                .addSelect('COUNT(user.id)', 'count')
                .groupBy('user.status')
                .getRawMany(),
            this.usersRepository
                .createQueryBuilder('user')
                .where('user.createdAt >= :startOfDay', { startOfDay })
                .andWhere('user.createdAt < :endOfDay', { endOfDay })
                .getCount(),
            this.usersRepository
                .createQueryBuilder('user')
                .where('user.role = :driverRole', { driverRole: user_role_enum_1.UserRole.DRIVER })
                .andWhere('user.createdAt >= :startOfDay', { startOfDay })
                .andWhere('user.createdAt < :endOfDay', { endOfDay })
                .getCount(),
        ]);
        const roleCounts = this.toRoleCountMap(roleRows);
        const statusCounts = this.toStatusCountMap(statusRows);
        return {
            totalUsers,
            totalDrivers: roleCounts[user_role_enum_1.UserRole.DRIVER],
            totalCashiers: roleCounts[user_role_enum_1.UserRole.CASHIER],
            totalStationManagers: roleCounts[user_role_enum_1.UserRole.STATION_MANAGER],
            totalStationOwners: roleCounts[user_role_enum_1.UserRole.STATION_OWNER],
            totalOrgManagers: roleCounts[user_role_enum_1.UserRole.ORG_MANAGER],
            totalOrgOwners: roleCounts[user_role_enum_1.UserRole.ORG_OWNER],
            totalYelyAdmins: roleCounts[user_role_enum_1.UserRole.YELY_ADMIN],
            activeUsers: statusCounts[account_status_enum_1.AccountStatus.ACTIVE],
            pendingUsers: statusCounts[account_status_enum_1.AccountStatus.PENDING],
            suspendedUsers: statusCounts[account_status_enum_1.AccountStatus.SUSPENDED],
            rejectedUsers: statusCounts[account_status_enum_1.AccountStatus.REJECTED],
            newDriversToday,
            newUsersToday,
        };
    }
    async getTransactionsSummary() {
        const { startOfDay, endOfDay } = this.getTodayRange();
        const [overallRaw, todayRaw] = await Promise.all([
            this.transactionsRepository
                .createQueryBuilder('transaction')
                .select('COUNT(transaction.id)', 'transactionCount')
                .addSelect('COALESCE(SUM(transaction.liters), 0)', 'totalLiters')
                .addSelect('COALESCE(SUM(transaction.amount), 0)', 'totalAmount')
                .addSelect('COALESCE(SUM(transaction.cashbackAmount), 0)', 'totalCashbackAmount')
                .where('transaction.status = :status', {
                status: transaction_status_enum_1.TransactionStatus.CONFIRMED,
            })
                .getRawOne(),
            this.transactionsRepository
                .createQueryBuilder('transaction')
                .select('COUNT(transaction.id)', 'transactionCount')
                .addSelect('COALESCE(SUM(transaction.liters), 0)', 'totalLiters')
                .addSelect('COALESCE(SUM(transaction.amount), 0)', 'totalAmount')
                .addSelect('COALESCE(SUM(transaction.cashbackAmount), 0)', 'totalCashbackAmount')
                .where('transaction.status = :status', {
                status: transaction_status_enum_1.TransactionStatus.CONFIRMED,
            })
                .andWhere('transaction.confirmedAt >= :startOfDay', { startOfDay })
                .andWhere('transaction.confirmedAt < :endOfDay', { endOfDay })
                .getRawOne(),
        ]);
        return {
            totalTransactionsConfirmed: this.toCount(overallRaw?.transactionCount),
            totalLiters: this.toDecimal(overallRaw?.totalLiters),
            totalAmount: this.toDecimal(overallRaw?.totalAmount),
            totalCashbackAmount: this.toDecimal(overallRaw?.totalCashbackAmount),
            transactionsToday: this.toCount(todayRaw?.transactionCount),
            litersToday: this.toDecimal(todayRaw?.totalLiters),
            amountToday: this.toDecimal(todayRaw?.totalAmount),
            cashbackToday: this.toDecimal(todayRaw?.totalCashbackAmount),
        };
    }
    async getStationsSummary() {
        const [totalStations, statusRows, byBrandRaw] = await Promise.all([
            this.stationsRepository.count(),
            this.stationsRepository
                .createQueryBuilder('station')
                .select('station.status', 'status')
                .addSelect('COUNT(station.id)', 'count')
                .groupBy('station.status')
                .getRawMany(),
            this.stationBrandsRepository
                .createQueryBuilder('stationBrand')
                .leftJoin(station_entity_1.Station, 'station', 'station.brandId = stationBrand.id')
                .leftJoin(transaction_entity_1.Transaction, 'transaction', 'transaction.stationId = station.id AND transaction.status = :status', { status: transaction_status_enum_1.TransactionStatus.CONFIRMED })
                .select('stationBrand.id', 'stationBrandId')
                .addSelect('stationBrand.name', 'stationBrandName')
                .addSelect('stationBrand.code', 'stationBrandCode')
                .addSelect('COUNT(DISTINCT station.id)', 'stationCount')
                .addSelect('COUNT(transaction.id)', 'confirmedTransactionCount')
                .addSelect('COALESCE(SUM(transaction.liters), 0)', 'totalLiters')
                .addSelect('COALESCE(SUM(transaction.amount), 0)', 'totalAmount')
                .addSelect('COALESCE(SUM(transaction.cashbackAmount), 0)', 'totalCashbackAmount')
                .groupBy('stationBrand.id')
                .addGroupBy('stationBrand.name')
                .addGroupBy('stationBrand.code')
                .orderBy('stationBrand.name', 'ASC')
                .getRawMany(),
        ]);
        const statusCounts = this.toStatusCountMap(statusRows);
        return {
            totalStations,
            activeStations: statusCounts[account_status_enum_1.AccountStatus.ACTIVE],
            pendingStations: statusCounts[account_status_enum_1.AccountStatus.PENDING],
            suspendedStations: statusCounts[account_status_enum_1.AccountStatus.SUSPENDED],
            rejectedStations: statusCounts[account_status_enum_1.AccountStatus.REJECTED],
            byBrand: byBrandRaw.map((row) => ({
                stationBrandId: row.stationBrandId,
                stationBrandName: row.stationBrandName,
                stationBrandCode: row.stationBrandCode,
                stationCount: this.toCount(row.stationCount),
                confirmedTransactionCount: this.toCount(row.confirmedTransactionCount),
                totalLiters: this.toDecimal(row.totalLiters),
                totalAmount: this.toDecimal(row.totalAmount),
                totalCashbackAmount: this.toDecimal(row.totalCashbackAmount),
            })),
        };
    }
    async getOrganizationsSummary() {
        const [totalOrganizations, statusRows] = await Promise.all([
            this.organizationsRepository.count(),
            this.organizationsRepository
                .createQueryBuilder('organization')
                .select('organization.status', 'status')
                .addSelect('COUNT(organization.id)', 'count')
                .groupBy('organization.status')
                .getRawMany(),
        ]);
        const statusCounts = this.toStatusCountMap(statusRows);
        return {
            totalOrganizations,
            activeOrganizations: statusCounts[account_status_enum_1.AccountStatus.ACTIVE],
            pendingOrganizations: statusCounts[account_status_enum_1.AccountStatus.PENDING],
            suspendedOrganizations: statusCounts[account_status_enum_1.AccountStatus.SUSPENDED],
            rejectedOrganizations: statusCounts[account_status_enum_1.AccountStatus.REJECTED],
        };
    }
    getTodayRange() {
        const now = new Date();
        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(startOfDay);
        endOfDay.setDate(endOfDay.getDate() + 1);
        return { startOfDay, endOfDay };
    }
    toRoleCountMap(rows) {
        const counts = {
            [user_role_enum_1.UserRole.DRIVER]: 0,
            [user_role_enum_1.UserRole.CASHIER]: 0,
            [user_role_enum_1.UserRole.STATION_MANAGER]: 0,
            [user_role_enum_1.UserRole.STATION_OWNER]: 0,
            [user_role_enum_1.UserRole.ORG_MANAGER]: 0,
            [user_role_enum_1.UserRole.ORG_OWNER]: 0,
            [user_role_enum_1.UserRole.YELY_ADMIN]: 0,
        };
        for (const row of rows) {
            counts[row.role] = this.toCount(row.count);
        }
        return counts;
    }
    toStatusCountMap(rows) {
        const counts = {
            [account_status_enum_1.AccountStatus.PENDING]: 0,
            [account_status_enum_1.AccountStatus.ACTIVE]: 0,
            [account_status_enum_1.AccountStatus.SUSPENDED]: 0,
            [account_status_enum_1.AccountStatus.REJECTED]: 0,
        };
        for (const row of rows) {
            counts[row.status] = this.toCount(row.count);
        }
        return counts;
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
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __param(2, (0, typeorm_1.InjectRepository)(station_entity_1.Station)),
    __param(3, (0, typeorm_1.InjectRepository)(station_brand_entity_1.StationBrand)),
    __param(4, (0, typeorm_1.InjectRepository)(organization_entity_1.Organization)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminService);
//# sourceMappingURL=admin.service.js.map