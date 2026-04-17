import { AppBaseEntity } from '../../../common/base/base.entity';
import { Transaction } from '../../transactions/entities/transaction.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

@Entity('fraud_alerts')
@Index('idx_fraud_alerts_is_resolved', ['isResolved'])
export class FraudAlert extends AppBaseEntity {
  @Index('idx_fraud_alerts_transaction_id', ['transactionId'])
  @Column({ type: 'uuid', name: 'transaction_id' })
  transactionId: string;

  @Column({ type: 'varchar', name: 'rule_code', length: 100 })
  ruleCode: string;

  @Column({ type: 'varchar' })
  reason: string;

  @Column({ type: 'boolean', name: 'is_resolved', default: false })
  isResolved: boolean;

  @Column({ type: 'uuid', name: 'resolved_by_id', nullable: true })
  resolvedById: string | null;

  @Column({ type: 'timestamptz', name: 'resolved_at', nullable: true })
  resolvedAt: Date | null;

  @ManyToOne(() => Transaction, { nullable: false })
  @JoinColumn({ name: 'transaction_id' })
  transaction: Transaction;
}
