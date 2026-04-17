import { Repository } from 'typeorm';
import { AuditAction } from '../../common/enums/audit-action.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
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
export declare class AuditLogsService {
    private readonly auditLogsRepository;
    constructor(auditLogsRepository: Repository<AuditLog>);
    createLog(params: CreateAuditLogParams): Promise<AuditLogResponse>;
    findAll(query: AuditLogsQueryDto): Promise<PaginatedResponse<AuditLogResponse>>;
    findById(id: string): Promise<AuditLogResponse>;
    private toResponse;
}
export {};
