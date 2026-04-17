import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { AuditAction } from '../../common/enums/audit-action.enum';
import { KycStatus } from '../../common/enums/kyc-status.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { Organization } from '../organizations/entities/organization.entity';
import { Station } from '../stations/entities/station.entity';
import { CreateKycRecordDto } from './dto/create-kyc-record.dto';
import { KycRecordsQueryDto } from './dto/kyc-records-query.dto';
import { ReviewKycRecordDto } from './dto/review-kyc-record.dto';
import { KycRecord } from './entities/kyc-record.entity';

type KycEntityType = 'STATION' | 'ORGANIZATION';

type StationTargetSummary = {
  type: 'STATION';
  id: string;
  name: string;
  stationCode: string;
  status: Station['status'];
  kycStatus: Station['kycStatus'];
};

type OrganizationTargetSummary = {
  type: 'ORGANIZATION';
  id: string;
  name: string;
  affiliationCode: string;
  status: Organization['status'];
  kycStatus: Organization['kycStatus'];
};

type KycTargetSummary = StationTargetSummary | OrganizationTargetSummary | null;

export type KycRecordResponse = {
  id: string;
  entityType: KycEntityType;
  entityId: string;
  documentType: string;
  documentUrl: string;
  status: KycStatus;
  rejectionReason: string | null;
  reviewedById: string | null;
  reviewedAt: Date | null;
  target: KycTargetSummary;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class KycService {
  constructor(
    @InjectRepository(KycRecord)
    private readonly kycRecordsRepository: Repository<KycRecord>,
    @InjectRepository(Station)
    private readonly stationsRepository: Repository<Station>,
    @InjectRepository(Organization)
    private readonly organizationsRepository: Repository<Organization>,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async findAll(
    query: KycRecordsQueryDto,
  ): Promise<PaginatedResponse<KycRecordResponse>> {
    const qb = this.kycRecordsRepository
      .createQueryBuilder('record')
      .orderBy('record.createdAt', 'DESC');

    if (query.entityType) {
      qb.andWhere('record.entityType = :entityType', {
        entityType: query.entityType,
      });
    }

    if (query.entityId) {
      qb.andWhere('record.entityId = :entityId', {
        entityId: query.entityId,
      });
    }

    if (query.status) {
      qb.andWhere('record.status = :status', {
        status: query.status,
      });
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    const [records, totalItems] = await qb.getManyAndCount();

    const targetsByKey = await this.loadTargetsForRecords(records);

    const data = records.map((record) => this.toResponse(record, targetsByKey));
    return toPaginatedResponse(data, query.page, query.limit, totalItems);
  }

  async findById(id: string): Promise<KycRecordResponse> {
    const record = await this.kycRecordsRepository.findOne({ where: { id } });

    if (!record) {
      throw new NotFoundException('KYC record not found');
    }

    const target = await this.resolveTargetSummary(
      record.entityType,
      record.entityId,
      false,
    );

    return this.toResponse(record, new Map([[this.targetKey(record), target]]));
  }

  async create(dto: CreateKycRecordDto): Promise<KycRecordResponse> {
    const entityType = this.normalizeEntityType(dto.entityType);
    await this.ensureTargetExists(entityType, dto.entityId);

    const record = this.kycRecordsRepository.create({
      entityType,
      entityId: dto.entityId,
      documentType: dto.documentType.trim(),
      documentUrl: dto.documentUrl.trim(),
      status: KycStatus.PENDING,
      rejectionReason: null,
      reviewedAt: null,
      reviewedById: null,
    });

    const savedRecord = await this.kycRecordsRepository.save(record);
    const target = await this.resolveTargetSummary(entityType, dto.entityId, false);

    return this.toResponse(savedRecord, new Map([[this.targetKey(savedRecord), target]]));
  }

  async review(id: string, dto: ReviewKycRecordDto): Promise<KycRecordResponse> {
    const record = await this.kycRecordsRepository.findOne({ where: { id } });

    if (!record) {
      throw new NotFoundException('KYC record not found');
    }

    const status = this.normalizeReviewStatus(dto.status);
    record.status = status;
    record.rejectionReason =
      status === KycStatus.REJECTED ? (dto.rejectionReason ?? null) : null;
    record.reviewedById = dto.reviewedById ?? null;
    record.reviewedAt = new Date();

    await this.updateTargetKycStatus(record.entityType, record.entityId, status);

    const savedRecord = await this.kycRecordsRepository.save(record);
    await this.logAudit(
      status === KycStatus.APPROVED
        ? AuditAction.KYC_APPROVED
        : AuditAction.KYC_REJECTED,
      dto.reviewedById ?? null,
      'KYC_RECORD',
      savedRecord.id,
      {
        entityTypeTarget: savedRecord.entityType,
        entityIdTarget: savedRecord.entityId,
        status: savedRecord.status,
      },
    );
    const target = await this.resolveTargetSummary(
      record.entityType,
      record.entityId,
      false,
    );

    return this.toResponse(savedRecord, new Map([[this.targetKey(savedRecord), target]]));
  }

  private normalizeEntityType(entityType: string): KycEntityType {
    if (entityType === 'STATION' || entityType === 'ORGANIZATION') {
      return entityType;
    }

    throw new BadRequestException('Unsupported KYC entityType');
  }

  private normalizeReviewStatus(status: KycStatus): KycStatus.APPROVED | KycStatus.REJECTED {
    if (status === KycStatus.APPROVED || status === KycStatus.REJECTED) {
      return status;
    }

    throw new BadRequestException('Review status must be APPROVED or REJECTED');
  }

  private async ensureTargetExists(
    entityType: KycEntityType,
    entityId: string,
  ): Promise<void> {
    if (entityType === 'STATION') {
      const station = await this.stationsRepository.findOne({ where: { id: entityId } });
      if (!station) {
        throw new NotFoundException('Station not found');
      }
      return;
    }

    const organization = await this.organizationsRepository.findOne({
      where: { id: entityId },
    });
    if (!organization) {
      throw new NotFoundException('Organization not found');
    }
  }

  private async updateTargetKycStatus(
    entityType: string,
    entityId: string,
    status: KycStatus.APPROVED | KycStatus.REJECTED,
  ): Promise<void> {
    const normalizedType = this.normalizeEntityType(entityType);

    if (normalizedType === 'STATION') {
      const station = await this.stationsRepository.findOne({ where: { id: entityId } });
      if (!station) {
        throw new NotFoundException('Station not found');
      }
      station.kycStatus = status;
      await this.stationsRepository.save(station);
      return;
    }

    const organization = await this.organizationsRepository.findOne({
      where: { id: entityId },
    });
    if (!organization) {
      throw new NotFoundException('Organization not found');
    }
    organization.kycStatus = status;
    await this.organizationsRepository.save(organization);
  }

  private async loadTargetsForRecords(
    records: KycRecord[],
  ): Promise<Map<string, KycTargetSummary>> {
    const stationIds = records
      .filter((record) => record.entityType === 'STATION')
      .map((record) => record.entityId);
    const organizationIds = records
      .filter((record) => record.entityType === 'ORGANIZATION')
      .map((record) => record.entityId);

    const [stations, organizations] = await Promise.all([
      stationIds.length
        ? this.stationsRepository.find({ where: { id: In(stationIds) } })
        : Promise.resolve([] as Station[]),
      organizationIds.length
        ? this.organizationsRepository.find({ where: { id: In(organizationIds) } })
        : Promise.resolve([] as Organization[]),
    ]);

    const stationMap = new Map(stations.map((station) => [station.id, station]));
    const organizationMap = new Map(
      organizations.map((organization) => [organization.id, organization]),
    );

    const targetMap = new Map<string, KycTargetSummary>();

    for (const record of records) {
      if (record.entityType === 'STATION') {
        const station = stationMap.get(record.entityId);
        targetMap.set(
          this.targetKey(record),
          station
            ? {
                type: 'STATION',
                id: station.id,
                name: station.name,
                stationCode: station.stationCode,
                status: station.status,
                kycStatus: station.kycStatus,
              }
            : null,
        );
        continue;
      }

      if (record.entityType === 'ORGANIZATION') {
        const organization = organizationMap.get(record.entityId);
        targetMap.set(
          this.targetKey(record),
          organization
            ? {
                type: 'ORGANIZATION',
                id: organization.id,
                name: organization.name,
                affiliationCode: organization.affiliationCode,
                status: organization.status,
                kycStatus: organization.kycStatus,
              }
            : null,
        );
      }
    }

    return targetMap;
  }

  private async resolveTargetSummary(
    entityType: string,
    entityId: string,
    strict: boolean,
  ): Promise<KycTargetSummary> {
    const normalizedType = this.normalizeEntityType(entityType);

    if (normalizedType === 'STATION') {
      const station = await this.stationsRepository.findOne({ where: { id: entityId } });
      if (!station) {
        if (strict) {
          throw new NotFoundException('Station not found');
        }
        return null;
      }
      return {
        type: 'STATION',
        id: station.id,
        name: station.name,
        stationCode: station.stationCode,
        status: station.status,
        kycStatus: station.kycStatus,
      };
    }

    const organization = await this.organizationsRepository.findOne({
      where: { id: entityId },
    });
    if (!organization) {
      if (strict) {
        throw new NotFoundException('Organization not found');
      }
      return null;
    }
    return {
      type: 'ORGANIZATION',
      id: organization.id,
      name: organization.name,
      affiliationCode: organization.affiliationCode,
      status: organization.status,
      kycStatus: organization.kycStatus,
    };
  }

  private toResponse(
    record: KycRecord,
    targetsByKey: Map<string, KycTargetSummary>,
  ): KycRecordResponse {
    return {
      id: record.id,
      entityType: this.normalizeEntityType(record.entityType),
      entityId: record.entityId,
      documentType: record.documentType,
      documentUrl: record.documentUrl,
      status: record.status,
      rejectionReason: record.rejectionReason,
      reviewedById: record.reviewedById,
      reviewedAt: record.reviewedAt,
      target: targetsByKey.get(this.targetKey(record)) ?? null,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  private targetKey(record: { entityType: string; entityId: string }): string {
    return `${record.entityType}:${record.entityId}`;
  }

  private async logAudit(
    action: AuditAction,
    actorUserId: string | null,
    entityType: string,
    entityId: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    try {
      await this.auditLogsService.createLog({
        action,
        actorUserId,
        entityType,
        entityId,
        metadata: metadata ?? null,
      });
    } catch {
      // Audit must not break business flow in foundation mode.
    }
  }
}
