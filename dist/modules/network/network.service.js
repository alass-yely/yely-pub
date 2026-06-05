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
exports.NetworkService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const account_status_enum_1 = require("../../common/enums/account-status.enum");
const network_link_status_enum_1 = require("../../common/enums/network-link-status.enum");
const network_link_type_enum_1 = require("../../common/enums/network-link-type.enum");
const referral_bonus_status_enum_1 = require("../../common/enums/referral-bonus-status.enum");
const transaction_status_enum_1 = require("../../common/enums/transaction-status.enum");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const pagination_util_1 = require("../../common/utils/pagination.util");
const driver_organization_membership_entity_1 = require("../organizations/entities/driver-organization-membership.entity");
const organization_entity_1 = require("../organizations/entities/organization.entity");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const user_entity_1 = require("../users/entities/user.entity");
const network_link_entity_1 = require("./entities/network-link.entity");
const REFERRAL_BONUS_AMOUNT = 500;
const REFERRAL_BONUS_MIN_CONFIRMED_TRANSACTIONS = 3;
let NetworkService = class NetworkService {
    networkLinksRepository;
    usersRepository;
    organizationsRepository;
    membershipsRepository;
    transactionsRepository;
    dataSource;
    constructor(networkLinksRepository, usersRepository, organizationsRepository, membershipsRepository, transactionsRepository, dataSource) {
        this.networkLinksRepository = networkLinksRepository;
        this.usersRepository = usersRepository;
        this.organizationsRepository = organizationsRepository;
        this.membershipsRepository = membershipsRepository;
        this.transactionsRepository = transactionsRepository;
        this.dataSource = dataSource;
    }
    async findAll(filters) {
        const qb = this.networkLinksRepository
            .createQueryBuilder('networkLink')
            .leftJoinAndSelect('networkLink.sourceUser', 'sourceUser')
            .leftJoinAndSelect('networkLink.sourceOrganization', 'sourceOrganization')
            .leftJoinAndSelect('networkLink.targetDriver', 'targetDriver')
            .orderBy('networkLink.createdAt', 'DESC');
        if (filters.type) {
            qb.andWhere('networkLink.type = :type', { type: filters.type });
        }
        if (filters.status) {
            qb.andWhere('networkLink.status = :status', { status: filters.status });
        }
        if (filters.targetDriverId) {
            qb.andWhere('networkLink.targetDriverId = :targetDriverId', {
                targetDriverId: filters.targetDriverId,
            });
        }
        if (filters.sourceUserId) {
            qb.andWhere('networkLink.sourceUserId = :sourceUserId', {
                sourceUserId: filters.sourceUserId,
            });
        }
        if (filters.sourceOrganizationId) {
            qb.andWhere('networkLink.sourceOrganizationId = :sourceOrganizationId', {
                sourceOrganizationId: filters.sourceOrganizationId,
            });
        }
        if (filters.q?.trim()) {
            qb.andWhere('(networkLink.codeUsed ILIKE :q OR sourceOrganization.name ILIKE :q OR sourceUser.phone ILIKE :q)', { q: `%${filters.q.trim()}%` });
        }
        qb.skip((filters.page - 1) * filters.limit).take(filters.limit);
        const [links, totalItems] = await qb.getManyAndCount();
        const data = links.map((link) => this.toResponse(link));
        return (0, pagination_util_1.toPaginatedResponse)(data, filters.page, filters.limit, totalItems);
    }
    async findById(id) {
        const link = await this.networkLinksRepository.findOne({
            where: { id },
            relations: {
                sourceUser: true,
                sourceOrganization: true,
                targetDriver: true,
            },
        });
        if (!link) {
            throw new common_1.NotFoundException('Network link not found');
        }
        return this.toResponse(link);
    }
    async previewReferralCode(code) {
        const normalizedCode = code.trim().toUpperCase();
        if (!normalizedCode) {
            return { valid: false };
        }
        const driver = await this.usersRepository.findOne({
            where: {
                referralCode: normalizedCode,
                role: user_role_enum_1.UserRole.DRIVER,
                status: account_status_enum_1.AccountStatus.ACTIVE,
            },
        });
        if (!driver) {
            return { valid: false };
        }
        return {
            valid: true,
            driver: {
                id: driver.id,
                firstName: driver.firstName,
                lastName: driver.lastName,
                role: user_role_enum_1.UserRole.DRIVER,
            },
        };
    }
    async previewAffiliationCode(code) {
        const normalizedCode = code.trim().toUpperCase();
        if (!normalizedCode) {
            return { valid: false };
        }
        const organization = await this.organizationsRepository.findOne({
            where: {
                affiliationCode: normalizedCode,
                status: account_status_enum_1.AccountStatus.ACTIVE,
            },
        });
        if (!organization) {
            return { valid: false };
        }
        return {
            valid: true,
            organization: {
                id: organization.id,
                name: organization.name,
                affiliationCode: organization.affiliationCode,
                status: organization.status,
            },
        };
    }
    async getDriverReferralSummary(driverId) {
        const driver = await this.usersRepository.findOne({
            where: { id: driverId },
        });
        if (!driver || driver.role !== user_role_enum_1.UserRole.DRIVER) {
            throw new common_1.NotFoundException('Driver not found');
        }
        const links = await this.networkLinksRepository.find({
            where: {
                type: network_link_type_enum_1.NetworkLinkType.REFERRAL,
                sourceUserId: driver.id,
                status: network_link_status_enum_1.NetworkLinkStatus.ACTIVE,
            },
            relations: { targetDriver: true },
            order: { createdAt: 'DESC' },
        });
        const referredDrivers = links.map((link) => ({
            id: link.targetDriver.id,
            firstName: link.targetDriver.firstName,
            lastName: link.targetDriver.lastName,
            phone: link.targetDriver.phone,
            status: link.targetDriver.status,
            createdAt: link.targetDriver.createdAt,
        }));
        const referralCode = driver.referralCode ?? null;
        const landingBaseUrl = process.env.LANDING_BASE_URL?.trim() ||
            'https://landing.yely.app/register';
        const shareLink = referralCode
            ? `${landingBaseUrl}?ref=${encodeURIComponent(referralCode)}`
            : null;
        return {
            referralCode,
            shareLink,
            invitationCount: referredDrivers.length,
            referredDrivers,
        };
    }
    async getReferralBonusSummaryForDriver(driverId) {
        const driver = await this.usersRepository.findOne({
            where: { id: driverId },
        });
        if (!driver || driver.role !== user_role_enum_1.UserRole.DRIVER) {
            throw new common_1.NotFoundException('Driver not found');
        }
        const activeReferralLinks = await this.networkLinksRepository
            .createQueryBuilder('networkLink')
            .leftJoinAndSelect('networkLink.targetDriver', 'targetDriver')
            .where('networkLink.type = :type', { type: network_link_type_enum_1.NetworkLinkType.REFERRAL })
            .andWhere('networkLink.sourceUserId = :sourceUserId', {
            sourceUserId: driver.id,
        })
            .andWhere('networkLink.status = :status', {
            status: network_link_status_enum_1.NetworkLinkStatus.ACTIVE,
        })
            .orderBy('networkLink.createdAt', 'DESC')
            .getMany();
        const uniqueReferralsByDriverId = new Map();
        for (const link of activeReferralLinks) {
            if (!uniqueReferralsByDriverId.has(link.targetDriverId)) {
                uniqueReferralsByDriverId.set(link.targetDriverId, link);
            }
        }
        const referralDriverIds = [...uniqueReferralsByDriverId.keys()];
        if (referralDriverIds.length === 0) {
            return {
                totalReferralsCount: 0,
                pendingReferralsCount: 0,
                eligibleReferralsCount: 0,
                pendingBonusAmount: 0,
                availableBonusAmount: 0,
                referrals: [],
            };
        }
        const confirmedCountsRaw = await this.transactionsRepository
            .createQueryBuilder('transaction')
            .select('transaction.driverId', 'driverId')
            .addSelect('COUNT(transaction.id)', 'confirmedCount')
            .where('transaction.driverId IN (:...driverIds)', {
            driverIds: referralDriverIds,
        })
            .andWhere('transaction.status = :status', {
            status: transaction_status_enum_1.TransactionStatus.CONFIRMED,
        })
            .groupBy('transaction.driverId')
            .getRawMany();
        const confirmedCountByDriverId = new Map();
        for (const row of confirmedCountsRaw) {
            confirmedCountByDriverId.set(row.driverId, Number(row.confirmedCount));
        }
        const referrals = [];
        for (const link of uniqueReferralsByDriverId.values()) {
            const confirmedTransactionsCount = confirmedCountByDriverId.get(link.targetDriverId) ?? 0;
            const isEligible = confirmedTransactionsCount >=
                REFERRAL_BONUS_MIN_CONFIRMED_TRANSACTIONS;
            referrals.push({
                driverId: link.targetDriver.id,
                firstName: link.targetDriver.firstName,
                lastName: link.targetDriver.lastName,
                phone: link.targetDriver.phone,
                confirmedTransactionsCount,
                bonusStatus: isEligible
                    ? referral_bonus_status_enum_1.ReferralBonusStatus.AVAILABLE
                    : referral_bonus_status_enum_1.ReferralBonusStatus.PENDING,
                bonusAmount: REFERRAL_BONUS_AMOUNT,
            });
        }
        const eligibleReferralsCount = referrals.filter((referral) => referral.bonusStatus === referral_bonus_status_enum_1.ReferralBonusStatus.AVAILABLE).length;
        const pendingReferralsCount = referrals.length - eligibleReferralsCount;
        return {
            totalReferralsCount: referrals.length,
            pendingReferralsCount,
            eligibleReferralsCount,
            pendingBonusAmount: pendingReferralsCount * REFERRAL_BONUS_AMOUNT,
            availableBonusAmount: eligibleReferralsCount * REFERRAL_BONUS_AMOUNT,
            referrals,
        };
    }
    async create(dto) {
        const targetDriver = await this.usersRepository.findOne({
            where: { id: dto.targetDriverId },
        });
        if (!targetDriver) {
            throw new common_1.NotFoundException('Target driver not found');
        }
        if (targetDriver.role !== user_role_enum_1.UserRole.DRIVER) {
            throw new common_1.BadRequestException('Target user must be a driver');
        }
        await this.validatePayloadByType(dto);
        await this.ensureNoLogicalDuplicate(dto);
        const link = this.networkLinksRepository.create({
            type: dto.type,
            status: network_link_status_enum_1.NetworkLinkStatus.PENDING,
            sourceUserId: dto.sourceUserId ?? null,
            sourceOrganizationId: dto.sourceOrganizationId ?? null,
            targetDriverId: dto.targetDriverId,
            codeUsed: dto.codeUsed,
        });
        await this.networkLinksRepository.save(link);
        return this.findById(link.id);
    }
    async updateStatus(id, dto) {
        const link = await this.networkLinksRepository.findOne({ where: { id } });
        if (!link) {
            throw new common_1.NotFoundException('Network link not found');
        }
        link.status = dto.status;
        await this.networkLinksRepository.save(link);
        return this.findById(link.id);
    }
    activate(id) {
        return this.updateStatus(id, { status: network_link_status_enum_1.NetworkLinkStatus.ACTIVE });
    }
    reject(id) {
        return this.updateStatus(id, { status: network_link_status_enum_1.NetworkLinkStatus.REJECTED });
    }
    async applyAffiliationCode(currentUser, dto) {
        if (currentUser.role !== user_role_enum_1.UserRole.DRIVER ||
            currentUser.status !== account_status_enum_1.AccountStatus.ACTIVE) {
            throw new common_1.ForbiddenException('Only active DRIVER accounts can apply affiliation codes');
        }
        const driver = await this.usersRepository.findOne({
            where: { id: currentUser.id },
        });
        if (!driver || driver.role !== user_role_enum_1.UserRole.DRIVER) {
            throw new common_1.ForbiddenException('Driver account not found');
        }
        if (driver.status !== account_status_enum_1.AccountStatus.ACTIVE) {
            throw new common_1.ForbiddenException('Driver account is not active');
        }
        const normalizedCode = dto.affiliationCode.trim().toUpperCase();
        if (normalizedCode.length === 0) {
            throw new common_1.BadRequestException('Invalid affiliation code');
        }
        const organization = await this.organizationsRepository.findOne({
            where: { affiliationCode: normalizedCode },
        });
        if (!organization) {
            throw new common_1.BadRequestException('Invalid affiliation code');
        }
        if (organization.status !== account_status_enum_1.AccountStatus.ACTIVE) {
            throw new common_1.BadRequestException('Organization must be active');
        }
        return this.dataSource.transaction(async (manager) => {
            const linksRepository = manager.getRepository(network_link_entity_1.NetworkLink);
            const membershipsRepository = manager.getRepository(driver_organization_membership_entity_1.DriverOrganizationMembership);
            const existingActiveLink = await linksRepository.findOne({
                where: {
                    type: network_link_type_enum_1.NetworkLinkType.AFFILIATION,
                    targetDriverId: driver.id,
                    status: network_link_status_enum_1.NetworkLinkStatus.ACTIVE,
                },
                order: { createdAt: 'DESC' },
            });
            if (existingActiveLink &&
                existingActiveLink.sourceOrganizationId === organization.id) {
                let membership = await membershipsRepository.findOne({
                    where: {
                        driverId: driver.id,
                        organizationId: organization.id,
                    },
                    order: { createdAt: 'DESC' },
                });
                if (!membership) {
                    membership = membershipsRepository.create({
                        driverId: driver.id,
                        organizationId: organization.id,
                        isActive: true,
                        approvedAt: new Date(),
                        approvedById: null,
                    });
                    membership = await membershipsRepository.save(membership);
                }
                else if (!membership.isActive) {
                    membership.isActive = true;
                    membership.approvedAt = new Date();
                    membership.approvedById = null;
                    membership = await membershipsRepository.save(membership);
                }
                return {
                    driver: this.toUserSummary(driver),
                    organization: this.toOrganizationSummary(organization),
                    networkLink: this.toAffiliationLinkSummary(existingActiveLink),
                    membership: this.toMembershipSummary(membership),
                    alreadyActive: true,
                };
            }
            await linksRepository
                .createQueryBuilder()
                .update(network_link_entity_1.NetworkLink)
                .set({ status: network_link_status_enum_1.NetworkLinkStatus.REJECTED })
                .where('type = :type', { type: network_link_type_enum_1.NetworkLinkType.AFFILIATION })
                .andWhere('target_driver_id = :driverId', { driverId: driver.id })
                .andWhere('status = :status', { status: network_link_status_enum_1.NetworkLinkStatus.ACTIVE })
                .andWhere('source_organization_id IS DISTINCT FROM :organizationId', {
                organizationId: organization.id,
            })
                .execute();
            await membershipsRepository
                .createQueryBuilder()
                .update(driver_organization_membership_entity_1.DriverOrganizationMembership)
                .set({ isActive: false })
                .where('driver_id = :driverId', { driverId: driver.id })
                .andWhere('is_active = :isActive', { isActive: true })
                .andWhere('organization_id != :organizationId', {
                organizationId: organization.id,
            })
                .execute();
            let affiliationLink = await linksRepository.findOne({
                where: {
                    type: network_link_type_enum_1.NetworkLinkType.AFFILIATION,
                    sourceOrganizationId: organization.id,
                    targetDriverId: driver.id,
                },
                order: { createdAt: 'DESC' },
            });
            if (!affiliationLink) {
                affiliationLink = linksRepository.create({
                    type: network_link_type_enum_1.NetworkLinkType.AFFILIATION,
                    status: network_link_status_enum_1.NetworkLinkStatus.ACTIVE,
                    sourceUserId: null,
                    sourceOrganizationId: organization.id,
                    targetDriverId: driver.id,
                    codeUsed: normalizedCode,
                });
            }
            else {
                affiliationLink.status = network_link_status_enum_1.NetworkLinkStatus.ACTIVE;
                affiliationLink.sourceUserId = null;
                affiliationLink.sourceOrganizationId = organization.id;
                affiliationLink.codeUsed = normalizedCode;
            }
            affiliationLink = await linksRepository.save(affiliationLink);
            let membership = await membershipsRepository.findOne({
                where: {
                    driverId: driver.id,
                    organizationId: organization.id,
                },
                order: { createdAt: 'DESC' },
            });
            if (!membership) {
                membership = membershipsRepository.create({
                    driverId: driver.id,
                    organizationId: organization.id,
                    isActive: true,
                    approvedAt: new Date(),
                    approvedById: null,
                });
            }
            else {
                membership.isActive = true;
                membership.approvedAt = new Date();
                membership.approvedById = null;
            }
            membership = await membershipsRepository.save(membership);
            return {
                driver: this.toUserSummary(driver),
                organization: this.toOrganizationSummary(organization),
                networkLink: this.toAffiliationLinkSummary(affiliationLink),
                membership: this.toMembershipSummary(membership),
                alreadyActive: false,
            };
        });
    }
    async getActiveAffiliationForDriver(driverId) {
        const driver = await this.usersRepository.findOne({
            where: { id: driverId },
        });
        if (!driver || driver.role !== user_role_enum_1.UserRole.DRIVER) {
            throw new common_1.NotFoundException('Driver not found');
        }
        const activeLink = await this.networkLinksRepository.findOne({
            where: {
                type: network_link_type_enum_1.NetworkLinkType.AFFILIATION,
                targetDriverId: driverId,
                status: network_link_status_enum_1.NetworkLinkStatus.ACTIVE,
            },
            relations: { sourceOrganization: true },
            order: { createdAt: 'DESC' },
        });
        let activeMembership = await this.membershipsRepository.findOne({
            where: { driverId, isActive: true },
            relations: { organization: true },
            order: { createdAt: 'DESC' },
        });
        if (!activeLink && !activeMembership) {
            return null;
        }
        let organization = null;
        if (activeLink?.sourceOrganization) {
            organization = activeLink.sourceOrganization;
        }
        else if (activeMembership?.organization) {
            organization = activeMembership.organization;
        }
        else if (activeLink?.sourceOrganizationId) {
            organization = await this.organizationsRepository.findOne({
                where: { id: activeLink.sourceOrganizationId },
            });
        }
        else if (activeMembership?.organizationId) {
            organization = await this.organizationsRepository.findOne({
                where: { id: activeMembership.organizationId },
            });
        }
        if (!organization) {
            return null;
        }
        if (!activeMembership) {
            activeMembership = await this.membershipsRepository.findOne({
                where: {
                    driverId,
                    organizationId: organization.id,
                    isActive: true,
                },
                relations: { organization: true },
                order: { createdAt: 'DESC' },
            });
        }
        return {
            organization: this.toOrganizationSummary(organization),
            membership: activeMembership
                ? this.toMembershipSummary(activeMembership)
                : null,
            networkLink: activeLink
                ? this.toAffiliationLinkSummary(activeLink)
                : null,
        };
    }
    async validatePayloadByType(dto) {
        if (dto.type === network_link_type_enum_1.NetworkLinkType.REFERRAL) {
            if (!dto.sourceUserId) {
                throw new common_1.BadRequestException('sourceUserId is required for REFERRAL');
            }
            if (dto.sourceOrganizationId) {
                throw new common_1.BadRequestException('sourceOrganizationId must be absent for REFERRAL');
            }
            if (dto.sourceUserId === dto.targetDriverId) {
                throw new common_1.BadRequestException('sourceUserId and targetDriverId must be different');
            }
            const sourceUser = await this.usersRepository.findOne({
                where: { id: dto.sourceUserId },
            });
            if (!sourceUser) {
                throw new common_1.NotFoundException('Source user not found');
            }
            if (sourceUser.role !== user_role_enum_1.UserRole.DRIVER) {
                throw new common_1.BadRequestException('Source user must be a driver');
            }
        }
        if (dto.type === network_link_type_enum_1.NetworkLinkType.AFFILIATION) {
            if (!dto.sourceOrganizationId) {
                throw new common_1.BadRequestException('sourceOrganizationId is required for AFFILIATION');
            }
            if (dto.sourceUserId) {
                throw new common_1.BadRequestException('sourceUserId must be absent for AFFILIATION');
            }
            const sourceOrganization = await this.organizationsRepository.findOne({
                where: { id: dto.sourceOrganizationId },
            });
            if (!sourceOrganization) {
                throw new common_1.NotFoundException('Source organization not found');
            }
        }
    }
    async ensureNoLogicalDuplicate(dto) {
        const qb = this.networkLinksRepository
            .createQueryBuilder('networkLink')
            .where('networkLink.type = :type', { type: dto.type })
            .andWhere('networkLink.targetDriverId = :targetDriverId', {
            targetDriverId: dto.targetDriverId,
        })
            .andWhere('networkLink.status IN (:...statuses)', {
            statuses: [network_link_status_enum_1.NetworkLinkStatus.PENDING, network_link_status_enum_1.NetworkLinkStatus.ACTIVE],
        });
        if (dto.type === network_link_type_enum_1.NetworkLinkType.REFERRAL) {
            qb.andWhere('networkLink.sourceUserId = :sourceUserId', {
                sourceUserId: dto.sourceUserId,
            });
        }
        if (dto.type === network_link_type_enum_1.NetworkLinkType.AFFILIATION) {
            qb.andWhere('networkLink.sourceOrganizationId = :sourceOrganizationId', {
                sourceOrganizationId: dto.sourceOrganizationId,
            });
        }
        const duplicate = await qb.getOne();
        if (duplicate) {
            throw new common_1.ConflictException('Network link already exists with active status');
        }
    }
    toResponse(link) {
        return {
            id: link.id,
            type: link.type,
            status: link.status,
            codeUsed: link.codeUsed,
            sourceUser: link.sourceUser
                ? {
                    id: link.sourceUser.id,
                    firstName: link.sourceUser.firstName,
                    lastName: link.sourceUser.lastName,
                    phone: link.sourceUser.phone,
                    role: link.sourceUser.role,
                    status: link.sourceUser.status,
                }
                : null,
            sourceOrganization: link.sourceOrganization
                ? {
                    id: link.sourceOrganization.id,
                    name: link.sourceOrganization.name,
                    affiliationCode: link.sourceOrganization.affiliationCode,
                    status: link.sourceOrganization.status,
                }
                : null,
            targetDriver: {
                id: link.targetDriver.id,
                firstName: link.targetDriver.firstName,
                lastName: link.targetDriver.lastName,
                phone: link.targetDriver.phone,
                role: link.targetDriver.role,
                status: link.targetDriver.status,
            },
            createdAt: link.createdAt,
            updatedAt: link.updatedAt,
        };
    }
    toUserSummary(user) {
        return {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone,
            role: user.role,
            status: user.status,
        };
    }
    toOrganizationSummary(organization) {
        return {
            id: organization.id,
            name: organization.name,
            affiliationCode: organization.affiliationCode,
            status: organization.status,
        };
    }
    toAffiliationLinkSummary(link) {
        return {
            id: link.id,
            type: link.type,
            status: link.status,
            codeUsed: link.codeUsed,
        };
    }
    toMembershipSummary(membership) {
        return {
            id: membership.id,
            organizationId: membership.organizationId,
            driverId: membership.driverId,
            isActive: membership.isActive,
            approvedAt: membership.approvedAt,
        };
    }
};
exports.NetworkService = NetworkService;
exports.NetworkService = NetworkService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(network_link_entity_1.NetworkLink)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(organization_entity_1.Organization)),
    __param(3, (0, typeorm_1.InjectRepository)(driver_organization_membership_entity_1.DriverOrganizationMembership)),
    __param(4, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], NetworkService);
//# sourceMappingURL=network.service.js.map