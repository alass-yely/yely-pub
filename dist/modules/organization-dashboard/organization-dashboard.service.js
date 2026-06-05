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
exports.OrganizationDashboardService = void 0;
const argon2 = __importStar(require("argon2"));
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const crypto_1 = require("crypto");
const typeorm_2 = require("typeorm");
const account_status_enum_1 = require("../../common/enums/account-status.enum");
const transaction_status_enum_1 = require("../../common/enums/transaction-status.enum");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const pagination_util_1 = require("../../common/utils/pagination.util");
const driver_organization_membership_entity_1 = require("../organizations/entities/driver-organization-membership.entity");
const organization_staff_assignment_entity_1 = require("../organizations/entities/organization-staff-assignment.entity");
const organization_entity_1 = require("../organizations/entities/organization.entity");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const user_entity_1 = require("../users/entities/user.entity");
let OrganizationDashboardService = class OrganizationDashboardService {
    organizationsRepository;
    usersRepository;
    driverMembershipsRepository;
    organizationAssignmentsRepository;
    transactionsRepository;
    dataSource;
    constructor(organizationsRepository, usersRepository, driverMembershipsRepository, organizationAssignmentsRepository, transactionsRepository, dataSource) {
        this.organizationsRepository = organizationsRepository;
        this.usersRepository = usersRepository;
        this.driverMembershipsRepository = driverMembershipsRepository;
        this.organizationAssignmentsRepository = organizationAssignmentsRepository;
        this.transactionsRepository = transactionsRepository;
        this.dataSource = dataSource;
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
    async getOrganizationsMeDashboardOverview(userId, role) {
        const organization = await this.resolveOrganizationForUser(userId, role);
        const [totalDrivers, totalManagers] = await Promise.all([
            this.driverMembershipsRepository.count({
                where: { organizationId: organization.id, isActive: true },
            }),
            this.organizationAssignmentsRepository
                .createQueryBuilder('assignment')
                .leftJoin('assignment.user', 'user')
                .where('assignment.organizationId = :organizationId', {
                organizationId: organization.id,
            })
                .andWhere('assignment.isActive = :isActive', { isActive: true })
                .andWhere('user.role = :role', { role: user_role_enum_1.UserRole.ORG_MANAGER })
                .getCount(),
        ]);
        return {
            organizationId: organization.id,
            organizationName: organization.name,
            affiliationCode: organization.affiliationCode,
            totalDrivers,
            totalManagers,
        };
    }
    async getOrganizationsMeDashboardDrivers(userId, role, page, pageSize) {
        const organization = await this.resolveOrganizationForUser(userId, role);
        const qb = this.driverMembershipsRepository
            .createQueryBuilder('membership')
            .leftJoinAndSelect('membership.driver', 'driver')
            .where('membership.organizationId = :organizationId', {
            organizationId: organization.id,
        })
            .andWhere('membership.isActive = :isActive', { isActive: true })
            .orderBy('membership.createdAt', 'DESC')
            .skip((page - 1) * pageSize)
            .take(pageSize);
        const [memberships, totalItems] = await qb.getManyAndCount();
        return {
            items: memberships.map((membership) => ({
                id: membership.driver.id,
                firstName: membership.driver.firstName,
                lastName: membership.driver.lastName,
                phone: membership.driver.phone,
                status: membership.driver.status,
                affiliatedAt: membership.createdAt,
                lastActivityAt: membership.driver.lastLoginAt,
            })),
            page,
            pageSize,
            totalItems,
            totalPages: totalItems === 0 ? 0 : Math.ceil(totalItems / pageSize),
        };
    }
    async getOrganizationsMeDashboardStaff(userId, role, page, pageSize) {
        const organization = await this.resolveOrganizationForUser(userId, role);
        const qb = this.organizationAssignmentsRepository
            .createQueryBuilder('assignment')
            .leftJoinAndSelect('assignment.user', 'user')
            .where('assignment.organizationId = :organizationId', {
            organizationId: organization.id,
        })
            .andWhere('assignment.isActive = :isActive', { isActive: true })
            .andWhere('user.role = :role', { role: user_role_enum_1.UserRole.ORG_MANAGER })
            .orderBy('assignment.createdAt', 'DESC')
            .skip((page - 1) * pageSize)
            .take(pageSize);
        const [assignments, totalItems] = await qb.getManyAndCount();
        return {
            items: assignments.map((assignment) => ({
                id: assignment.user.id,
                firstName: assignment.user.firstName,
                lastName: assignment.user.lastName,
                phone: assignment.user.phone,
                email: assignment.user.email,
                status: assignment.user.status,
                createdAt: assignment.createdAt,
            })),
            page,
            pageSize,
            totalItems,
            totalPages: totalItems === 0 ? 0 : Math.ceil(totalItems / pageSize),
        };
    }
    async getOrganizationMeProfile(userId, role) {
        const organization = await this.resolveOrganizationForUser(userId, role);
        const user = await this.usersRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return {
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone,
            email: user.email ?? organization.email ?? null,
        };
    }
    async updateOrganizationMeProfile(userId, role, dto) {
        const organization = await this.resolveOrganizationForUser(userId, role);
        const user = await this.usersRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const normalizedPhone = this.normalizePhone(dto.phone);
        const normalizedEmail = dto.email?.trim().toLowerCase() ?? null;
        const [existingPhone, existingEmail] = await Promise.all([
            this.usersRepository.findOne({ where: { phone: normalizedPhone } }),
            normalizedEmail
                ? this.usersRepository.findOne({ where: { email: normalizedEmail } })
                : Promise.resolve(null),
        ]);
        if (existingPhone && existingPhone.id !== user.id) {
            throw new common_1.ConflictException('Phone already exists');
        }
        if (existingEmail && existingEmail.id !== user.id) {
            throw new common_1.ConflictException('Email already exists');
        }
        user.firstName = dto.firstName.trim();
        user.lastName = dto.lastName.trim();
        user.phone = normalizedPhone;
        user.email = normalizedEmail;
        const savedUser = await this.usersRepository.save(user);
        if (savedUser.role === user_role_enum_1.UserRole.ORG_OWNER && normalizedEmail) {
            organization.email = normalizedEmail;
            await this.organizationsRepository.save(organization);
        }
        return {
            firstName: savedUser.firstName,
            lastName: savedUser.lastName,
            phone: savedUser.phone,
            email: savedUser.email,
        };
    }
    async createOrganizationManager(userId, role, dto) {
        const organization = await this.resolveOrganizationForUser(userId, role);
        const normalizedPhone = this.normalizePhone(dto.phone);
        const normalizedEmail = dto.email?.trim().toLowerCase() ?? null;
        const createdManager = await this.dataSource.transaction(async (manager) => {
            const usersRepository = manager.getRepository(user_entity_1.User);
            const assignmentsRepository = manager.getRepository(organization_staff_assignment_entity_1.OrganizationStaffAssignment);
            const [existingPhone, existingEmail] = await Promise.all([
                usersRepository.findOne({ where: { phone: normalizedPhone } }),
                normalizedEmail
                    ? usersRepository.findOne({ where: { email: normalizedEmail } })
                    : Promise.resolve(null),
            ]);
            if (existingPhone) {
                throw new common_1.ConflictException('Phone already exists');
            }
            if (existingEmail) {
                throw new common_1.ConflictException('Email already exists');
            }
            const temporaryPin = this.generateTemporaryPin();
            const pinHash = await argon2.hash(temporaryPin);
            const createdUser = usersRepository.create({
                firstName: dto.firstName.trim(),
                lastName: dto.lastName.trim(),
                phone: normalizedPhone,
                email: normalizedEmail,
                role: user_role_enum_1.UserRole.ORG_MANAGER,
                status: account_status_enum_1.AccountStatus.PENDING,
                isPhoneVerified: true,
                pinHash,
                qrCodeToken: null,
                referralCode: null,
                isTestAccount: false,
            });
            const savedUser = await usersRepository.save(createdUser);
            const assignment = assignmentsRepository.create({
                userId: savedUser.id,
                organizationId: organization.id,
                isActive: true,
            });
            await assignmentsRepository.save(assignment);
            return savedUser;
        });
        return {
            id: createdManager.id,
            firstName: createdManager.firstName,
            lastName: createdManager.lastName,
            phone: createdManager.phone,
            email: createdManager.email,
            status: createdManager.status,
            role: createdManager.role,
            createdAt: createdManager.createdAt,
        };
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
    normalizePhone(phone) {
        const clean = phone.replace(/\D/g, '');
        const normalized = clean.startsWith('00') ? clean.slice(2) : clean;
        if (normalized.startsWith('225')) {
            return `+${normalized}`;
        }
        return `+225${normalized}`;
    }
    generateTemporaryPin() {
        return (0, crypto_1.randomInt)(100000, 1000000).toString();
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
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(driver_organization_membership_entity_1.DriverOrganizationMembership)),
    __param(3, (0, typeorm_1.InjectRepository)(organization_staff_assignment_entity_1.OrganizationStaffAssignment)),
    __param(4, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], OrganizationDashboardService);
//# sourceMappingURL=organization-dashboard.service.js.map