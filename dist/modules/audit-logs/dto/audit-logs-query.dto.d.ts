import { PaginationQueryDto } from '../../../common/dtos/pagination-query.dto';
import { AuditAction } from '../../../common/enums/audit-action.enum';
export declare class AuditLogsQueryDto extends PaginationQueryDto {
    action?: AuditAction;
    actorUserId?: string;
    entityType?: string;
    entityId?: string;
}
