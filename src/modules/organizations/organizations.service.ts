import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListQueryDto } from '../../common/dto/list-query.dto';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { AuditAction } from '../../common/enums/audit-action.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
import { AuditLog } from '../audit-logs/entities/audit-log.entity';
import { UsersService } from '../users/users.service';
import { CreateOrganizationLeadDto } from './dto/create-organization-lead.dto';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { OrganizationLead } from './entities/organization-lead.entity';
import { Organization } from './entities/organization.entity';

type OrganizationOwnerResponse = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserRole;
  status: AccountStatus;
};

export type OrganizationResponse = {
  id: string;
  name: string;
  affiliationCode: string;
  rccm: string | null;
  legalRepresentativeName: string | null;
  status: Organization['status'];
  kycStatus: Organization['kycStatus'];
  owner: OrganizationOwnerResponse;
  createdAt: Date;
  updatedAt: Date;
};

export type OrganizationLeadResponse = {
  organizationName: string;
  contactName: string;
  phone: string;
  email: string | null;
  fleetSize: number | null;
  status: 'RECEIVED';
};

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectRepository(Organization)
    private readonly organizationsRepository: Repository<Organization>,
    @InjectRepository(OrganizationLead)
    private readonly organizationLeadsRepository: Repository<OrganizationLead>,
    @InjectRepository(AuditLog)
    private readonly auditLogsRepository: Repository<AuditLog>,
    private readonly usersService: UsersService,
  ) {}

  async findAll(
    query: ListQueryDto,
  ): Promise<PaginatedResponse<OrganizationResponse>> {
    const qb = this.organizationsRepository
      .createQueryBuilder('organization')
      .leftJoinAndSelect('organization.owner', 'owner')
      .orderBy('organization.name', 'ASC');

    if (query.q?.trim()) {
      qb.andWhere(
        '(organization.name ILIKE :q OR organization.affiliationCode ILIKE :q)',
        { q: `%${query.q.trim()}%` },
      );
    }

    if (query.status?.trim()) {
      qb.andWhere('organization.status = :status', {
        status: query.status.trim().toUpperCase(),
      });
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    const [organizations, totalItems] = await qb.getManyAndCount();
    const data = organizations.map((organization) =>
      this.toResponse(organization),
    );

    return toPaginatedResponse(data, query.page, query.limit, totalItems);
  }

  async findById(id: string): Promise<OrganizationResponse> {
    const organization = await this.organizationsRepository.findOne({
      where: { id },
      relations: { owner: true },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return this.toResponse(organization);
  }

  async create(dto: CreateOrganizationDto): Promise<OrganizationResponse> {
    await this.ensureUniqueAffiliationCode(dto.affiliationCode);
    await this.validateOwner(dto.ownerId);
    const normalizedRccm = dto.rccm?.trim();

    if (!normalizedRccm) {
      throw new BadRequestException('RCCM is required');
    }

    const organization = this.organizationsRepository.create({
      name: dto.name,
      affiliationCode: dto.affiliationCode,
      ownerId: dto.ownerId,
      rccm: normalizedRccm,
      legalRepresentativeName: dto.legalRepresentativeName ?? null,
    });

    await this.organizationsRepository.save(organization);
    await this.logAudit(
      AuditAction.ORGANIZATION_CREATED,
      null,
      'ORGANIZATION',
      organization.id,
      {
        ownerId: organization.ownerId,
        affiliationCode: organization.affiliationCode,
      },
    );
    return this.findById(organization.id);
  }

  async createLead(
    dto: CreateOrganizationLeadDto,
  ): Promise<OrganizationLeadResponse> {
    const lead = this.organizationLeadsRepository.create({
      organizationName: dto.organizationName.trim(),
      contactName: dto.contactName.trim(),
      phone: dto.phone.trim(),
      email: dto.email?.trim() ?? null,
      fleetSize: dto.fleetSize ?? null,
      status: 'RECEIVED',
    });

    const savedLead = await this.organizationLeadsRepository.save(lead);

    return {
      organizationName: savedLead.organizationName,
      contactName: savedLead.contactName,
      phone: savedLead.phone,
      email: savedLead.email,
      fleetSize: savedLead.fleetSize,
      status: 'RECEIVED',
    };
  }

  async update(
    id: string,
    dto: UpdateOrganizationDto,
  ): Promise<OrganizationResponse> {
    const organization = await this.organizationsRepository.findOne({
      where: { id },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    if (
      dto.affiliationCode !== undefined &&
      dto.affiliationCode !== organization.affiliationCode
    ) {
      await this.ensureUniqueAffiliationCode(dto.affiliationCode, id);
      organization.affiliationCode = dto.affiliationCode;
    }

    if (dto.name !== undefined) {
      organization.name = dto.name;
    }

    if (dto.rccm !== undefined) {
      const normalizedRccm = dto.rccm.trim();
      if (!normalizedRccm) {
        throw new BadRequestException('RCCM cannot be empty');
      }
      organization.rccm = normalizedRccm;
    }

    if (dto.legalRepresentativeName !== undefined) {
      organization.legalRepresentativeName =
        dto.legalRepresentativeName || null;
    }

    if (dto.status !== undefined) {
      organization.status = dto.status;
    }

    if (dto.kycStatus !== undefined) {
      organization.kycStatus = dto.kycStatus;
    }

    await this.organizationsRepository.save(organization);
    return this.findById(organization.id);
  }

  async activate(id: string): Promise<OrganizationResponse> {
    return this.update(id, { status: AccountStatus.ACTIVE });
  }

  async suspend(id: string): Promise<OrganizationResponse> {
    return this.update(id, { status: AccountStatus.SUSPENDED });
  }

  private async ensureUniqueAffiliationCode(
    affiliationCode: string,
    exceptId?: string,
  ): Promise<void> {
    const qb = this.organizationsRepository
      .createQueryBuilder('organization')
      .where('organization.affiliationCode = :affiliationCode', {
        affiliationCode,
      });

    if (exceptId) {
      qb.andWhere('organization.id != :exceptId', { exceptId });
    }

    const existingOrganization = await qb.getOne();

    if (existingOrganization) {
      throw new ConflictException('Affiliation code already exists');
    }
  }

  private async validateOwner(ownerId: string): Promise<void> {
    const owner = await this.usersService.findById(ownerId);

    if (!owner) {
      throw new NotFoundException('Organization owner not found');
    }

    if (![UserRole.ORG_OWNER, UserRole.YELY_ADMIN].includes(owner.role)) {
      throw new BadRequestException('Owner role is not allowed');
    }
  }

  private toResponse(organization: Organization): OrganizationResponse {
    return {
      id: organization.id,
      name: organization.name,
      affiliationCode: organization.affiliationCode,
      rccm: organization.rccm,
      legalRepresentativeName: organization.legalRepresentativeName,
      status: organization.status,
      kycStatus: organization.kycStatus,
      owner: {
        id: organization.owner.id,
        firstName: organization.owner.firstName,
        lastName: organization.owner.lastName,
        phone: organization.owner.phone,
        role: organization.owner.role,
        status: organization.owner.status,
      },
      createdAt: organization.createdAt,
      updatedAt: organization.updatedAt,
    };
  }

  private async logAudit(
    action: AuditAction,
    actorUserId: string | null,
    entityType: string,
    entityId: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    try {
      await this.auditLogsRepository.save(
        this.auditLogsRepository.create({
          action,
          actorUserId,
          entityType,
          entityId,
          metadata: metadata ?? null,
          ipAddress: null,
          userAgent: null,
        }),
      );
    } catch {
      // Audit must not break business flow in foundation mode.
    }
  }
}
