import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditAction } from '../../common/enums/audit-action.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
import { AuditLogsQueryDto } from './dto/audit-logs-query.dto';
import { AuditLog } from './entities/audit-log.entity';

type CreateAuditLogParams = {
  action: AuditAction;
  actorUserId?: string | null;
  entityType?: string | null;
  entityId?: string | null;
  metadata?: Record<string, unknown> | null;
};

export type AuditLogResponse = {
  id: string;
  action: AuditAction;
  actorUserId: string | null;
  entityType: string | null;
  entityId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class AuditLogsService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogsRepository: Repository<AuditLog>,
  ) {}

  async createLog(params: CreateAuditLogParams): Promise<AuditLogResponse> {
    const log = this.auditLogsRepository.create({
      action: params.action,
      actorUserId: params.actorUserId ?? null,
      entityType: params.entityType ?? null,
      entityId: params.entityId ?? null,
      metadata: params.metadata ?? null,
      ipAddress: null,
      userAgent: null,
    });

    const savedLog = await this.auditLogsRepository.save(log);
    return this.toResponse(savedLog);
  }

  async findAll(
    query: AuditLogsQueryDto,
  ): Promise<PaginatedResponse<AuditLogResponse>> {
    const qb = this.auditLogsRepository
      .createQueryBuilder('audit')
      .orderBy('audit.createdAt', 'DESC');

    if (query.action) {
      qb.andWhere('audit.action = :action', { action: query.action });
    }

    if (query.actorUserId) {
      qb.andWhere('audit.actorUserId = :actorUserId', {
        actorUserId: query.actorUserId,
      });
    }

    if (query.entityType?.trim()) {
      qb.andWhere('audit.entityType = :entityType', {
        entityType: query.entityType.trim(),
      });
    }

    if (query.entityId) {
      qb.andWhere('audit.entityId = :entityId', {
        entityId: query.entityId,
      });
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    const [logs, totalItems] = await qb.getManyAndCount();
    return toPaginatedResponse(
      logs.map((log) => this.toResponse(log)),
      query.page,
      query.limit,
      totalItems,
    );
  }

  async findById(id: string): Promise<AuditLogResponse> {
    const log = await this.auditLogsRepository.findOne({ where: { id } });

    if (!log) {
      throw new NotFoundException('Audit log not found');
    }

    return this.toResponse(log);
  }

  private toResponse(log: AuditLog): AuditLogResponse {
    return {
      id: log.id,
      action: log.action,
      actorUserId: log.actorUserId,
      entityType: log.entityType,
      entityId: log.entityId,
      metadata: log.metadata,
      createdAt: log.createdAt,
      updatedAt: log.updatedAt,
    };
  }
}
