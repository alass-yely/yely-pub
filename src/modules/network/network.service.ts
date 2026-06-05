import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { NetworkLinkStatus } from '../../common/enums/network-link-status.enum';
import { NetworkLinkType } from '../../common/enums/network-link-type.enum';
import { ReferralBonusStatus } from '../../common/enums/referral-bonus-status.enum';
import { TransactionStatus } from '../../common/enums/transaction-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import type { CurrentUser } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
import { DriverOrganizationMembership } from '../organizations/entities/driver-organization-membership.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { ApplyAffiliationCodeDto } from './dto/apply-affiliation-code.dto';
import { CreateNetworkLinkDto } from './dto/create-network-link.dto';
import { ListNetworkLinksQueryDto } from './dto/list-network-links-query.dto';
import { UpdateNetworkLinkStatusDto } from './dto/update-network-link-status.dto';
import { NetworkLink } from './entities/network-link.entity';

type NetworkUserSummary = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserRole;
  status: User['status'];
};

type NetworkOrganizationSummary = {
  id: string;
  name: string;
  affiliationCode: string;
  status: Organization['status'];
};

export type NetworkLinkResponse = {
  id: string;
  type: NetworkLinkType;
  status: NetworkLinkStatus;
  codeUsed: string;
  sourceUser: NetworkUserSummary | null;
  sourceOrganization: NetworkOrganizationSummary | null;
  targetDriver: NetworkUserSummary;
  createdAt: Date;
  updatedAt: Date;
};

type DriverAffiliationOrganization = {
  id: string;
  name: string;
  affiliationCode: string;
  status: Organization['status'];
};

type DriverAffiliationMembership = {
  id: string;
  organizationId: string;
  driverId: string;
  isActive: boolean;
  approvedAt: Date | null;
};

type DriverAffiliationNetworkLink = {
  id: string;
  type: NetworkLinkType;
  status: NetworkLinkStatus;
  codeUsed: string;
};

type PublicReferralDriverPreview = {
  id: string;
  firstName: string;
  lastName: string;
  role: UserRole.DRIVER;
};

type PublicAffiliationOrganizationPreview = {
  id: string;
  name: string;
  affiliationCode: string;
  status: Organization['status'];
};

export type DriverAffiliationResponse = {
  organization: DriverAffiliationOrganization;
  membership: DriverAffiliationMembership | null;
  networkLink: DriverAffiliationNetworkLink | null;
};

export type ApplyAffiliationResult = {
  driver: NetworkUserSummary;
  organization: DriverAffiliationOrganization;
  networkLink: DriverAffiliationNetworkLink;
  membership: DriverAffiliationMembership;
  alreadyActive: boolean;
};

export type NetworkPublicReferralPreviewResponse =
  | {
      valid: true;
      driver: PublicReferralDriverPreview;
    }
  | {
      valid: false;
    };

export type NetworkPublicAffiliationPreviewResponse =
  | {
      valid: true;
      organization: PublicAffiliationOrganizationPreview;
    }
  | {
      valid: false;
    };

type DriverReferralSummaryItem = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  status: User['status'];
  createdAt: Date;
};

export type DriverReferralSummaryResponse = {
  referralCode: string | null;
  shareLink: string | null;
  invitationCount: number;
  referredDrivers: DriverReferralSummaryItem[];
};

type DriverReferralBonusSummaryItem = {
  driverId: string;
  firstName: string;
  lastName: string;
  phone: string;
  confirmedTransactionsCount: number;
  bonusStatus: ReferralBonusStatus;
  bonusAmount: number;
};

export type DriverReferralBonusSummaryResponse = {
  totalReferralsCount: number;
  pendingReferralsCount: number;
  eligibleReferralsCount: number;
  pendingBonusAmount: number;
  availableBonusAmount: number;
  referrals: DriverReferralBonusSummaryItem[];
};

const REFERRAL_BONUS_AMOUNT = 500;
const REFERRAL_BONUS_MIN_CONFIRMED_TRANSACTIONS = 3;

@Injectable()
export class NetworkService {
  constructor(
    @InjectRepository(NetworkLink)
    private readonly networkLinksRepository: Repository<NetworkLink>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Organization)
    private readonly organizationsRepository: Repository<Organization>,
    @InjectRepository(DriverOrganizationMembership)
    private readonly membershipsRepository: Repository<DriverOrganizationMembership>,
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(
    filters: ListNetworkLinksQueryDto,
  ): Promise<PaginatedResponse<NetworkLinkResponse>> {
    // Listing admin paginé des liens du moteur réseau unifié.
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
      qb.andWhere(
        '(networkLink.codeUsed ILIKE :q OR sourceOrganization.name ILIKE :q OR sourceUser.phone ILIKE :q)',
        { q: `%${filters.q.trim()}%` },
      );
    }

    qb.skip((filters.page - 1) * filters.limit).take(filters.limit);

    const [links, totalItems] = await qb.getManyAndCount();
    const data = links.map((link) => this.toResponse(link));
    return toPaginatedResponse(data, filters.page, filters.limit, totalItems);
  }

  async findById(id: string): Promise<NetworkLinkResponse> {
    const link = await this.networkLinksRepository.findOne({
      where: { id },
      relations: {
        sourceUser: true,
        sourceOrganization: true,
        targetDriver: true,
      },
    });

    if (!link) {
      throw new NotFoundException('Network link not found');
    }

    return this.toResponse(link);
  }

  async previewReferralCode(
    code: string,
  ): Promise<NetworkPublicReferralPreviewResponse> {
    const normalizedCode = code.trim().toUpperCase();
    if (!normalizedCode) {
      return { valid: false };
    }

    const driver = await this.usersRepository.findOne({
      where: {
        referralCode: normalizedCode,
        role: UserRole.DRIVER,
        status: AccountStatus.ACTIVE,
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
        role: UserRole.DRIVER,
      },
    };
  }

  async previewAffiliationCode(
    code: string,
  ): Promise<NetworkPublicAffiliationPreviewResponse> {
    const normalizedCode = code.trim().toUpperCase();
    if (!normalizedCode) {
      return { valid: false };
    }

    const organization = await this.organizationsRepository.findOne({
      where: {
        affiliationCode: normalizedCode,
        status: AccountStatus.ACTIVE,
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

  async getDriverReferralSummary(
    driverId: string,
  ): Promise<DriverReferralSummaryResponse> {
    const driver = await this.usersRepository.findOne({
      where: { id: driverId },
    });

    if (!driver || driver.role !== UserRole.DRIVER) {
      throw new NotFoundException('Driver not found');
    }

    const links = await this.networkLinksRepository.find({
      where: {
        type: NetworkLinkType.REFERRAL,
        sourceUserId: driver.id,
        status: NetworkLinkStatus.ACTIVE,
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
    const landingBaseUrl =
      process.env.LANDING_BASE_URL?.trim() ||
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

  async getReferralBonusSummaryForDriver(
    driverId: string,
  ): Promise<DriverReferralBonusSummaryResponse> {
    const driver = await this.usersRepository.findOne({
      where: { id: driverId },
    });

    if (!driver || driver.role !== UserRole.DRIVER) {
      throw new NotFoundException('Driver not found');
    }

    const activeReferralLinks = await this.networkLinksRepository
      .createQueryBuilder('networkLink')
      .leftJoinAndSelect('networkLink.targetDriver', 'targetDriver')
      .where('networkLink.type = :type', { type: NetworkLinkType.REFERRAL })
      .andWhere('networkLink.sourceUserId = :sourceUserId', {
        sourceUserId: driver.id,
      })
      .andWhere('networkLink.status = :status', {
        status: NetworkLinkStatus.ACTIVE,
      })
      .orderBy('networkLink.createdAt', 'DESC')
      .getMany();

    // Protection anti-doublons: un filleul ne compte qu'une seule fois.
    const uniqueReferralsByDriverId = new Map<string, NetworkLink>();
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
        status: TransactionStatus.CONFIRMED,
      })
      .groupBy('transaction.driverId')
      .getRawMany<{ driverId: string; confirmedCount: string }>();

    const confirmedCountByDriverId = new Map<string, number>();
    for (const row of confirmedCountsRaw) {
      confirmedCountByDriverId.set(row.driverId, Number(row.confirmedCount));
    }

    const referrals: DriverReferralBonusSummaryItem[] = [];
    for (const link of uniqueReferralsByDriverId.values()) {
      const confirmedTransactionsCount =
        confirmedCountByDriverId.get(link.targetDriverId) ?? 0;
      const isEligible =
        confirmedTransactionsCount >=
        REFERRAL_BONUS_MIN_CONFIRMED_TRANSACTIONS;

      referrals.push({
        driverId: link.targetDriver.id,
        firstName: link.targetDriver.firstName,
        lastName: link.targetDriver.lastName,
        phone: link.targetDriver.phone,
        confirmedTransactionsCount,
        bonusStatus: isEligible
          ? ReferralBonusStatus.AVAILABLE
          : ReferralBonusStatus.PENDING,
        bonusAmount: REFERRAL_BONUS_AMOUNT,
      });
    }

    const eligibleReferralsCount = referrals.filter(
      (referral) => referral.bonusStatus === ReferralBonusStatus.AVAILABLE,
    ).length;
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

  async create(dto: CreateNetworkLinkDto): Promise<NetworkLinkResponse> {
    // Création générique d'un lien réseau (REFERRAL ou AFFILIATION).
    const targetDriver = await this.usersRepository.findOne({
      where: { id: dto.targetDriverId },
    });

    if (!targetDriver) {
      throw new NotFoundException('Target driver not found');
    }

    if (targetDriver.role !== UserRole.DRIVER) {
      throw new BadRequestException('Target user must be a driver');
    }

    await this.validatePayloadByType(dto);
    await this.ensureNoLogicalDuplicate(dto);

    const link = this.networkLinksRepository.create({
      type: dto.type,
      status: NetworkLinkStatus.PENDING,
      sourceUserId: dto.sourceUserId ?? null,
      sourceOrganizationId: dto.sourceOrganizationId ?? null,
      targetDriverId: dto.targetDriverId,
      codeUsed: dto.codeUsed,
    });

    await this.networkLinksRepository.save(link);
    return this.findById(link.id);
  }

  async updateStatus(
    id: string,
    dto: UpdateNetworkLinkStatusDto,
  ): Promise<NetworkLinkResponse> {
    const link = await this.networkLinksRepository.findOne({ where: { id } });

    if (!link) {
      throw new NotFoundException('Network link not found');
    }

    link.status = dto.status;
    await this.networkLinksRepository.save(link);
    return this.findById(link.id);
  }

  activate(id: string): Promise<NetworkLinkResponse> {
    return this.updateStatus(id, { status: NetworkLinkStatus.ACTIVE });
  }

  reject(id: string): Promise<NetworkLinkResponse> {
    return this.updateStatus(id, { status: NetworkLinkStatus.REJECTED });
  }

  async applyAffiliationCode(
    currentUser: CurrentUser,
    dto: ApplyAffiliationCodeDto,
  ): Promise<ApplyAffiliationResult> {
    // Foundation affiliation: un DRIVER actif applique un code organization.
    if (
      currentUser.role !== UserRole.DRIVER ||
      currentUser.status !== AccountStatus.ACTIVE
    ) {
      throw new ForbiddenException(
        'Only active DRIVER accounts can apply affiliation codes',
      );
    }

    const driver = await this.usersRepository.findOne({
      where: { id: currentUser.id },
    });
    if (!driver || driver.role !== UserRole.DRIVER) {
      throw new ForbiddenException('Driver account not found');
    }
    if (driver.status !== AccountStatus.ACTIVE) {
      throw new ForbiddenException('Driver account is not active');
    }

    const normalizedCode = dto.affiliationCode.trim().toUpperCase();
    if (normalizedCode.length === 0) {
      throw new BadRequestException('Invalid affiliation code');
    }

    const organization = await this.organizationsRepository.findOne({
      where: { affiliationCode: normalizedCode },
    });
    if (!organization) {
      throw new BadRequestException('Invalid affiliation code');
    }
    if (organization.status !== AccountStatus.ACTIVE) {
      throw new BadRequestException('Organization must be active');
    }

    // Transaction DB pour garder cohérents lien réseau + membership.
    return this.dataSource.transaction(async (manager) => {
      const linksRepository = manager.getRepository(NetworkLink);
      const membershipsRepository = manager.getRepository(
        DriverOrganizationMembership,
      );

      const existingActiveLink = await linksRepository.findOne({
        where: {
          type: NetworkLinkType.AFFILIATION,
          targetDriverId: driver.id,
          status: NetworkLinkStatus.ACTIVE,
        },
        order: { createdAt: 'DESC' },
      });

      // Idempotence: si déjà affilié activement à cette org, on ne recrée pas de lien.
      if (
        existingActiveLink &&
        existingActiveLink.sourceOrganizationId === organization.id
      ) {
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
        } else if (!membership.isActive) {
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

      // Désactive l'affiliation active vers d'autres organisations.
      await linksRepository
        .createQueryBuilder()
        .update(NetworkLink)
        .set({ status: NetworkLinkStatus.REJECTED })
        .where('type = :type', { type: NetworkLinkType.AFFILIATION })
        .andWhere('target_driver_id = :driverId', { driverId: driver.id })
        .andWhere('status = :status', { status: NetworkLinkStatus.ACTIVE })
        .andWhere('source_organization_id IS DISTINCT FROM :organizationId', {
          organizationId: organization.id,
        })
        .execute();

      // Désactive aussi l'ancien membership actif vers une autre organisation.
      await membershipsRepository
        .createQueryBuilder()
        .update(DriverOrganizationMembership)
        .set({ isActive: false })
        .where('driver_id = :driverId', { driverId: driver.id })
        .andWhere('is_active = :isActive', { isActive: true })
        .andWhere('organization_id != :organizationId', {
          organizationId: organization.id,
        })
        .execute();

      let affiliationLink = await linksRepository.findOne({
        where: {
          type: NetworkLinkType.AFFILIATION,
          sourceOrganizationId: organization.id,
          targetDriverId: driver.id,
        },
        order: { createdAt: 'DESC' },
      });

      // Réactive un lien existant si possible, sinon en crée un nouveau.
      if (!affiliationLink) {
        affiliationLink = linksRepository.create({
          type: NetworkLinkType.AFFILIATION,
          status: NetworkLinkStatus.ACTIVE,
          sourceUserId: null,
          sourceOrganizationId: organization.id,
          targetDriverId: driver.id,
          codeUsed: normalizedCode,
        });
      } else {
        affiliationLink.status = NetworkLinkStatus.ACTIVE;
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

      // Même stratégie côté membership: create ou reactivate.
      if (!membership) {
        membership = membershipsRepository.create({
          driverId: driver.id,
          organizationId: organization.id,
          isActive: true,
          approvedAt: new Date(),
          approvedById: null,
        });
      } else {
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

  async getActiveAffiliationForDriver(
    driverId: string,
  ): Promise<DriverAffiliationResponse | null> {
    // Lit l'affiliation active depuis les deux projections (link et membership).
    const driver = await this.usersRepository.findOne({
      where: { id: driverId },
    });
    if (!driver || driver.role !== UserRole.DRIVER) {
      throw new NotFoundException('Driver not found');
    }

    const activeLink = await this.networkLinksRepository.findOne({
      where: {
        type: NetworkLinkType.AFFILIATION,
        targetDriverId: driverId,
        status: NetworkLinkStatus.ACTIVE,
      },
      relations: { sourceOrganization: true },
      order: { createdAt: 'DESC' },
    });

    let activeMembership = await this.membershipsRepository.findOne({
      where: { driverId, isActive: true },
      relations: { organization: true },
      order: { createdAt: 'DESC' },
    });

    // Aucune affiliation active détectée.
    if (!activeLink && !activeMembership) {
      return null;
    }

    let organization: Organization | null = null;
    if (activeLink?.sourceOrganization) {
      organization = activeLink.sourceOrganization;
    } else if (activeMembership?.organization) {
      organization = activeMembership.organization;
    } else if (activeLink?.sourceOrganizationId) {
      organization = await this.organizationsRepository.findOne({
        where: { id: activeLink.sourceOrganizationId },
      });
    } else if (activeMembership?.organizationId) {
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

  private async validatePayloadByType(
    dto: CreateNetworkLinkDto,
  ): Promise<void> {
    // Validation explicite du payload selon le type de lien demandé.
    if (dto.type === NetworkLinkType.REFERRAL) {
      if (!dto.sourceUserId) {
        throw new BadRequestException('sourceUserId is required for REFERRAL');
      }

      if (dto.sourceOrganizationId) {
        throw new BadRequestException(
          'sourceOrganizationId must be absent for REFERRAL',
        );
      }

      if (dto.sourceUserId === dto.targetDriverId) {
        throw new BadRequestException(
          'sourceUserId and targetDriverId must be different',
        );
      }

      const sourceUser = await this.usersRepository.findOne({
        where: { id: dto.sourceUserId },
      });

      if (!sourceUser) {
        throw new NotFoundException('Source user not found');
      }

      if (sourceUser.role !== UserRole.DRIVER) {
        throw new BadRequestException('Source user must be a driver');
      }
    }

    if (dto.type === NetworkLinkType.AFFILIATION) {
      if (!dto.sourceOrganizationId) {
        throw new BadRequestException(
          'sourceOrganizationId is required for AFFILIATION',
        );
      }

      if (dto.sourceUserId) {
        throw new BadRequestException(
          'sourceUserId must be absent for AFFILIATION',
        );
      }

      const sourceOrganization = await this.organizationsRepository.findOne({
        where: { id: dto.sourceOrganizationId },
      });

      if (!sourceOrganization) {
        throw new NotFoundException('Source organization not found');
      }
    }
  }

  private async ensureNoLogicalDuplicate(
    dto: CreateNetworkLinkDto,
  ): Promise<void> {
    // Empêche la création d'un doublon actif/en attente sur le même couple logique.
    const qb = this.networkLinksRepository
      .createQueryBuilder('networkLink')
      .where('networkLink.type = :type', { type: dto.type })
      .andWhere('networkLink.targetDriverId = :targetDriverId', {
        targetDriverId: dto.targetDriverId,
      })
      .andWhere('networkLink.status IN (:...statuses)', {
        statuses: [NetworkLinkStatus.PENDING, NetworkLinkStatus.ACTIVE],
      });

    if (dto.type === NetworkLinkType.REFERRAL) {
      qb.andWhere('networkLink.sourceUserId = :sourceUserId', {
        sourceUserId: dto.sourceUserId,
      });
    }

    if (dto.type === NetworkLinkType.AFFILIATION) {
      qb.andWhere('networkLink.sourceOrganizationId = :sourceOrganizationId', {
        sourceOrganizationId: dto.sourceOrganizationId,
      });
    }

    const duplicate = await qb.getOne();

    if (duplicate) {
      throw new ConflictException(
        'Network link already exists with active status',
      );
    }
  }

  private toResponse(link: NetworkLink): NetworkLinkResponse {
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

  private toUserSummary(user: User): NetworkUserSummary {
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      role: user.role,
      status: user.status,
    };
  }

  private toOrganizationSummary(
    organization: Organization,
  ): DriverAffiliationOrganization {
    return {
      id: organization.id,
      name: organization.name,
      affiliationCode: organization.affiliationCode,
      status: organization.status,
    };
  }

  private toAffiliationLinkSummary(
    link: NetworkLink,
  ): DriverAffiliationNetworkLink {
    return {
      id: link.id,
      type: link.type,
      status: link.status,
      codeUsed: link.codeUsed,
    };
  }

  private toMembershipSummary(
    membership: DriverOrganizationMembership,
  ): DriverAffiliationMembership {
    return {
      id: membership.id,
      organizationId: membership.organizationId,
      driverId: membership.driverId,
      isActive: membership.isActive,
      approvedAt: membership.approvedAt,
    };
  }
}
