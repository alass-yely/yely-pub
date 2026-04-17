import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { AuditLogsQueryDto } from './dto/audit-logs-query.dto';
import { AuditLogResponse, AuditLogsService } from './audit-logs.service';
export declare class AuditLogsController {
    private readonly auditLogsService;
    constructor(auditLogsService: AuditLogsService);
    findAll(query: AuditLogsQueryDto): Promise<PaginatedResponse<AuditLogResponse>>;
    findById(id: string): Promise<AuditLogResponse>;
}
