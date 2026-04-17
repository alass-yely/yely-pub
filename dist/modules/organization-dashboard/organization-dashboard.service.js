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
exports.OrganizationDashboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const transaction_status_enum_1 = require("../../common/enums/transaction-status.enum");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const pagination_util_1 = require("../../common/utils/pagination.util");
const driver_organization_membership_entity_1 = require("../organizations/entities/driver-organization-membership.entity");
const organization_staff_assignment_entity_1 = require("../organizations/entities/organization-staff-assignment.entity");
const organization_entity_1 = require("../organizations/entities/organization.entity");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
let OrganizationDashboardService = class OrganizationDashboardService {
    organizationsRepository;
    driverMembershipsRepository;
    organizationAssignmentsRepository;
    transactionsRepository;
    constructor(organizationsRepository, driverMembershipsRepository, organizationAssignmentsRepository, transactionsRepository) {
        this.organizationsRepository = organizationsRepository;
        this.driverMembershipsRepository = driverMembershipsRepository;
        this.organizationAssignmentsRepository = organizationAssignmentsRepository;
        this.transactionsRepository = transactionsRepository;
    }
    async getMeOverview(userId, role) {
        const organization = await this.resolveOrganizationForUser(userId, role);
        const [totalDrivers, activeDrivers, totalsRaw, recentTransactions, recentDrivers,] = await Promise.all([
            this.driverMembershipsRepository.count({
                where: { organizationId: organization.id },
            }),
            this.driverMembershipsRepository.count({
                where: { organizationId: organization.id, isActive: true },
            }),
            this.transactionsRepository
                .createQueryBuilder('transaction')
                .select('COUNT(transaction.id)', 'totalTransactions')
                .addSelect('COALESCE(SUM(transaction.liters), 0)', 'totalLiters')
                .addSelect('COALESCE(SUM(transaction.amount), 0)', 'totalAmount')
                .addSelect('COALESCE(SUM(transaction.cashbackAmount), 0)', 'totalCashbackAmount')
                .where('transaction.organizationId = :organizationId', {
                organizationId: organization.id,
            })
                .andWhere('transaction.status = :status', {
                status: transaction_status_enum_1.TransactionStatus.CONFIRMED,
            })
                .getRawOne(),
            this.transactionsRepository
                .createQueryBuilder('transaction')
                .leftJoinAndSelect('transaction.driver', 'driver')
                .leftJoinAndSelect('transaction.station', 'station')
                .where('transaction.organizationId = :organizationId', {
                organizationId: organization.id,
            })
                .orderBy('transaction.confirmedAt', 'DESC')
                .addOrderBy('transaction.createdAt', 'DESC')
                .take(10)
                .getMany(),
            this.driverMembershipsRepository
                .createQueryBuilder('membership')
                .leftJoinAndSelect('membership.driver', 'driver')
                .where('membership.organizationId = :organizationId', {
                organizationId: organization.id,
            })
                .andWhere('membership.isActive = :isActive', { isActive: true })
                .orderBy('membership.createdAt', 'DESC')
                .take(10)
                .getMany(),
        ]);
        return {
            organization: this.toOrganizationMinimal(organization),
            metrics: {
                totalDrivers,
                activeDrivers,
                totalTransactions: this.toCount(totalsRaw?.totalTransactions),
                totalLiters: this.toDecimal(totalsRaw?.totalLiters),
                totalAmount: this.toDecimal(totalsRaw?.totalAmount),
                totalCashbackAmount: this.toDecimal(totalsRaw?.totalCashbackAmount),
            },
            recentTransactions: recentTransactions.map((transaction) => this.toTransactionSummary(transaction)),
            recentDrivers: recentDrivers.map((membership) => this.toDriverSummary(membership)),
        };
    }
    async getMeDrivers(userId, role, page, limit) {
        const organization = await this.resolveOrganizationForUser(userId, role);
        const qb = this.driverMembershipsRepository
            .createQueryBuilder('membership')
            .leftJoinAndSelect('membership.driver', 'driver')
            .where('membership.organizationId = :organizationId', {
            organizationId: organization.id,
        })
            .andWhere('membership.isActive = :isActive', { isActive: true })
            .orderBy('membership.createdAt', 'DESC')
            .skip((page - 1) * limit)
            .take(limit);
        const [memberships, totalItems] = await qb.getManyAndCount();
        const data = memberships.map((membership) => this.toDriverSummary(membership));
        return (0, pagination_util_1.toPaginatedResponse)(data, page, limit, totalItems);
    }
    async getMeTransactions(userId, role, query) {
        const organization = await this.resolveOrganizationForUser(userId, role);
        const qb = this.transactionsRepository
            .createQueryBuilder('transaction')
            .leftJoinAndSelect('transaction.driver', 'driver')
            .leftJoinAndSelect('transaction.station', 'station')
            .where('transaction.organizationId = :organizationId', {
            organizationId: organization.id,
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
        const organization = await this.resolveOrganizationForUser(userId, role);
        const qb = this.organizationAssignmentsRepository
            .createQueryBuilder('assignment')
            .leftJoinAndSelect('assignment.user', 'user')
            .where('assignment.organizationId = :organizationId', {
            organizationId: organization.id,
        })
            .andWhere('assignment.isActive = :isActive', { isActive: true })
            .orderBy('assignment.createdAt', 'DESC')
            .skip((page - 1) * limit)
            .take(limit);
        const [assignments, totalItems] = await qb.getManyAndCount();
        const data = assignments.map((assignment) => this.toStaffSummary(assignment));
        return (0, pagination_util_1.toPaginatedResponse)(data, page, limit, totalItems);
    }
    async resolveOrganizationForUser(userId, role) {
        if (role === user_role_enum_1.UserRole.ORG_OWNER) {
            const organization = await this.organizationsRepository.findOne({
                where: { ownerId: userId },
            });
            if (!organization) {
                throw new common_1.NotFoundException('Organization not found for owner');
            }
            return organization;
        }
        if (role === user_role_enum_1.UserRole.ORG_MANAGER) {
            const assignment = await this.organizationAssignmentsRepository.findOne({
                where: {
                    userId,
                    isActive: true,
                },
                relations: { organization: true },
                order: { createdAt: 'DESC' },
            });
            if (!assignment?.organization) {
                throw new common_1.NotFoundException('Organization not found for manager');
            }
            return assignment.organization;
        }
        if (role === user_role_enum_1.UserRole.YELY_ADMIN) {
            const ownedOrganization = await this.organizationsRepository.findOne({
                where: { ownerId: userId },
            });
            if (ownedOrganization) {
                return ownedOrganization;
            }
            const assignment = await this.organizationAssignmentsRepository.findOne({
                where: {
                    userId,
                    isActive: true,
                },
                relations: { organization: true },
                order: { createdAt: 'DESC' },
            });
            if (assignment?.organization) {
                return assignment.organization;
            }
            throw new common_1.BadRequestException('No organization context available for YELY_ADMIN on /me scope. Use an organization-scoped endpoint instead.');
        }
        throw new common_1.ForbiddenException('Role is not allowed for organization dashboard');
    }
    toOrganizationMinimal(organization) {
        return {
            id: organization.id,
            name: organization.name,
            affiliationCode: organization.affiliationCode,
            status: organization.status,
        };
    }
    toDriverSummary(membership) {
        return {
            id: membership.driver.id,
            firstName: membership.driver.firstName,
            lastName: membership.driver.lastName,
            phone: membership.driver.phone,
            status: membership.driver.status,
            affiliatedAt: membership.createdAt,
        };
    }
    toStationSummary(station) {
        return {
            id: station.id,
            name: station.name,
            stationCode: station.stationCode,
            status: station.status,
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
            station: this.toStationSummary(transaction.station),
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
};
exports.OrganizationDashboardService = OrganizationDashboardService;
exports.OrganizationDashboardService = OrganizationDashboardService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(organization_entity_1.Organization)),
    __param(1, (0, typeorm_1.InjectRepository)(driver_organization_membership_entity_1.DriverOrganizationMembership)),
    __param(2, (0, typeorm_1.InjectRepository)(organization_staff_assignment_entity_1.OrganizationStaffAssignment)),
    __param(3, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], OrganizationDashboardService);
//# sourceMappingURL=organization-dashboard.service.js.map