import { AppBaseEntity } from '../../../common/base/base.entity';
import { AuditAction } from '../../../common/enums/audit-action.enum';
export declare class AuditLog extends AppBaseEntity {
    action: AuditAction;
    actorUserId: string | null;
    entityType: string | null;
    entityId: string | null;
    metadata: Record<string, unknown> | null;
    ipAddress: string | null;
    userAgent: string | null;
}
