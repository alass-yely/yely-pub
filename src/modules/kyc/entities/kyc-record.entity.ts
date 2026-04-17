import { AppBaseEntity } from '../../../common/base/base.entity';
import { KycStatus } from '../../../common/enums/kyc-status.enum';
import { Column, Entity, Index } from 'typeorm';

@Entity('kyc_records')
@Index('idx_kyc_records_status', ['status'])
@Index('idx_kyc_records_entity', ['entityType', 'entityId'])
export class KycRecord extends AppBaseEntity {
  @Column({ type: 'varchar', name: 'entity_type', length: 30 })
  entityType: string;

  @Column({ type: 'uuid', name: 'entity_id' })
  entityId: string;

  @Column({ type: 'varchar', name: 'document_type', length: 80 })
  documentType: string;

  @Column({ type: 'varchar', name: 'document_url' })
  documentUrl: string;

  @Column({
    type: 'enum',
    enum: KycStatus,
    default: KycStatus.PENDING,
  })
  status: KycStatus;

  @Column({ type: 'varchar', name: 'rejection_reason', nullable: true })
  rejectionReason: string | null;

  @Column({ type: 'uuid', name: 'reviewed_by_id', nullable: true })
  reviewedById: string | null;

  @Column({ type: 'timestamptz', name: 'reviewed_at', nullable: true })
  reviewedAt: Date | null;
}
