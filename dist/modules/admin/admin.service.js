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
exports.AdminService = void 0;
const argon2 = __importStar(require("argon2"));
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const account_status_enum_1 = require("../../common/enums/account-status.enum");
const transaction_status_enum_1 = require("../../common/enums/transaction-status.enum");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const phone_util_1 = require("../../common/utils/phone.util");
const pagination_util_1 = require("../../common/utils/pagination.util");
const driver_organization_membership_entity_1 = require("../organizations/entities/driver-organization-membership.entity");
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
    driverMembershipsRepository;
    constructor(usersRepository, transactionsRepository, stationsRepository, stationBrandsRepository, organizationsRepository, driverMembershipsRepository) {
        this.usersRepository = usersRepository;
        this.transactionsRepository = transactionsRepository;
        this.stationsRepository = stationsRepository;
        this.stationBrandsRepository = stationBrandsRepository;
        this.organizationsRepository = organizationsRepository;
        this.driverMembershipsRepository = driverMembershipsRepository;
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
    async findAllUsers(query) {
        const organizationId = query.organizationId?.trim();
        const organizationName = query.organizationName?.trim();
        const hasOrganizationFilter = Boolean(organizationId || organizationName);
        if (hasOrganizationFilter && query.role && query.role !== user_role_enum_1.UserRole.DRIVER) {
            throw new common_1.BadRequestException('organization filter is only supported for DRIVER users');
        }
        const effectiveRole = hasOrganizationFilter ? user_role_enum_1.UserRole.DRIVER : query.role;
        const qb = this.usersRepository
            .createQueryBuilder('user')
            .select('user.id', 'user_id')
            .addSelect('user.firstName', 'user_firstName')
            .addSelect('user.lastName', 'user_lastName')
            .addSelect('user.phone', 'user_phone')
            .addSelect('user.role', 'user_role')
            .addSelect('user.status', 'user_status')
            .addSelect('user.createdAt', 'user_createdAt');
        if (hasOrganizationFilter) {
            const membershipsSubQb = this.driverMembershipsRepository
                .createQueryBuilder('membership')
                .distinctOn(['membership.driverId'])
                .innerJoin(organization_entity_1.Organization, 'filtered_organization', 'filtered_organization.id = membership.organizationId')
                .select('membership.driverId', 'driverId')
                .addSelect('membership.organizationId', 'organizationId')
                .addSelect('filtered_organization.name', 'organizationName')
                .addSelect('membership.createdAt', 'affiliatedAt')
                .where('membership.isActive = :isActive', { isActive: true })
                .orderBy('membership.driverId', 'ASC')
                .addOrderBy('membership.createdAt', 'DESC');
            if (organizationId) {
                membershipsSubQb.andWhere('membership.organizationId = :organizationId', {
                    organizationId,
                });
            }
            else if (organizationName) {
                membershipsSubQb.andWhere('filtered_organization.name ILIKE :organizationName', {
                    organizationName: `%${organizationName}%`,
                });
            }
            qb.innerJoin(`(${membershipsSubQb.getQuery()})`, 'driver_membership', 'driver_membership."driverId" = user.id')
                .setParameters(membershipsSubQb.getParameters())
                .addSelect('driver_membership."affiliatedAt"', 'affiliatedAt')
                .addSelect('driver_membership."organizationId"', 'organization_id')
                .addSelect('driver_membership."organizationName"', 'organization_name')
                .orderBy('driver_membership."affiliatedAt"', 'DESC')
                .addOrderBy('user.createdAt', 'DESC');
        }
        else {
            qb.addSelect('NULL', 'affiliatedAt')
                .addSelect('NULL', 'organization_id')
                .addSelect('NULL', 'organization_name')
                .orderBy('user.createdAt', 'DESC');
        }
        if (effectiveRole) {
            qb.andWhere('user.role = :role', { role: effectiveRole });
        }
        if (query.status) {
            qb.andWhere('user.status = :status', { status: query.status });
        }
        if (query.search?.trim()) {
            const search = `%${query.search.trim()}%`;
            qb.andWhere('(user.firstName ILIKE :search OR user.lastName ILIKE :search OR user.phone ILIKE :search)', { search });
        }
        const countQb = qb.clone();
        qb.skip((query.page - 1) * query.limit).take(query.limit);
        countQb.select('COUNT(DISTINCT user.id)', 'totalItems');
        countQb.orderBy();
        const [rows, countRaw] = await Promise.all([
            qb.getRawMany(),
            countQb.getRawOne(),
        ]);
        const totalItems = Number.parseInt(countRaw?.totalItems ?? '0', 10);
        const data = rows.map((row) => this.toAdminListUserResponse(row));
        return (0, pagination_util_1.toPaginatedResponse)(data, query.page, query.limit, totalItems);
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
    async createStationOwner(dto) {
        const normalizedPhone = (0, phone_util_1.normalizePhoneNumber)(dto.phone);
        const existingUser = await this.usersRepository.findOne({
            where: { phone: normalizedPhone },
        });
        if (existingUser) {
            throw new common_1.ConflictException('Phone already exists');
        }
        const pinHash = await argon2.hash(dto.pin);
        const user = this.usersRepository.create({
            firstName: dto.firstName.trim(),
            lastName: dto.lastName.trim(),
            phone: normalizedPhone,
            pinHash,
            role: user_role_enum_1.UserRole.STATION_OWNER,
            status: account_status_enum_1.AccountStatus.ACTIVE,
            isPhoneVerified: true,
            qrCodeToken: null,
            referralCode: null,
            isTestAccount: false,
        });
        const savedUser = await this.usersRepository.save(user);
        return this.toAdminStationOwnerResponse(savedUser);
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
    toAdminListUserResponse(row) {
        const response = {
            id: row.user_id,
            firstName: row.user_firstName,
            lastName: row.user_lastName,
            phone: row.user_phone,
            role: row.user_role,
            status: row.user_status,
            createdAt: new Date(row.user_createdAt),
        };
        if (row.affiliatedAt) {
            response.affiliatedAt = new Date(row.affiliatedAt);
        }
        if (row.organization_id && row.organization_name) {
            response.organization = {
                id: row.organization_id,
                name: row.organization_name,
            };
        }
        return response;
    }
    toAdminStationOwnerResponse(user) {
        return {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone,
            role: user.role,
            status: user.status,
            createdAt: user.createdAt,
        };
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
    __param(5, (0, typeorm_1.InjectRepository)(driver_organization_membership_entity_1.DriverOrganizationMembership)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminService);
//# sourceMappingURL=admin.service.js.map