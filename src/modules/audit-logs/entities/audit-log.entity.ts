import { AppBaseEntity } from '../../../common/base/base.entity';
import { AuditAction } from '../../../common/enums/audit-action.enum';
import { Column, Entity, Index } from 'typeorm';

@Entity('audit_logs')
@Index('idx_audit_logs_action', ['action'])
@Index('idx_audit_logs_actor_user_id', ['actorUserId'])
export class AuditLog extends AppBaseEntity {
  @Column({ type: 'enum', enum: AuditAction })
  action: AuditAction;

  @Column({ type: 'uuid', name: 'actor_user_id', nullable: true })
  actorUserId: string | null;

  @Column({ type: 'varchar', name: 'entity_type', length: 50, nullable: true })
  entityType: string | null;

  @Column({ type: 'uuid', name: 'entity_id', nullable: true })
  entityId: string | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown> | null;

  @Column({ type: 'varchar', name: 'ip_address', length: 64, nullable: true })
  ipAddress: string | null;

  @Column({ type: 'varchar', name: 'user_agent', nullable: true })
  userAgent: string | null;
}
