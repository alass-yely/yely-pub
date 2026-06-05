import { AppBaseEntity } from '../../../common/base/base.entity';
import { FuelType } from '../../../common/enums/fuel-type.enum';
import { TransactionStatus } from '../../../common/enums/transaction-status.enum';
import { Organization } from '../../organizations/entities/organization.entity';
import { Pump } from '../../stations/entities/pump.entity';
import { StationWorkSession } from '../../stations/entities/station-work-session.entity';
import { Station } from '../../stations/entities/station.entity';
import { User } from '../../users/entities/user.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

@Entity('transactions')
@Index('idx_transactions_status', ['status'])
export class Transaction extends AppBaseEntity {
  @Index('uq_transactions_reference', { unique: true })
  @Column({ type: 'varchar', length: 80 })
  reference: string;

  @Index('idx_transactions_driver_id', ['driverId'])
  @Column({ type: 'uuid', name: 'driver_id' })
  driverId: string;

  @Index('idx_transactions_cashier_id', ['cashierId'])
  @Column({ type: 'uuid', name: 'cashier_id' })
  cashierId: string;

  @Index('idx_transactions_pump_id', ['pumpId'])
  @Column({ type: 'uuid', name: 'pump_id', nullable: true })
  pumpId: string | null;

  @Index('idx_transactions_work_session_id', ['workSessionId'])
  @Column({ type: 'uuid', name: 'work_session_id', nullable: true })
  workSessionId: string | null;

  @Index('idx_transactions_station_id', ['stationId'])
  @Column({ type: 'uuid', name: 'station_id' })
  stationId: string;

  @Index('idx_transactions_organization_id', ['organizationId'])
  @Column({ type: 'uuid', name: 'organization_id', nullable: true })
  organizationId: string | null;

  @Column({ type: 'enum', enum: FuelType, name: 'fuel_type' })
  fuelType: FuelType;

  @Column({ type: 'decimal', precision: 12, scale: 3 })
  liters: string;

  @Column({ type: 'decimal', precision: 14, scale: 2 })
  amount: string;

  @Column({ type: 'varchar', name: 'pump_photo_url' })
  pumpPhotoUrl: string;

  @Column({
    type: 'decimal',
    name: 'cashback_rate_per_liter',
    precision: 12,
    scale: 4,
  })
  cashbackRatePerLiter: string;

  @Column({ type: 'decimal', name: 'cashback_amount', precision: 14, scale: 2 })
  cashbackAmount: string;

  @Column({
    type: 'enum',
    enum: TransactionStatus,
    default: TransactionStatus.DRAFT,
  })
  status: TransactionStatus;

  @Column({ type: 'timestamptz', name: 'confirmed_at', nullable: true })
  confirmedAt: Date | null;

  @Column({ type: 'varchar', name: 'cancellation_reason', nullable: true })
  cancellationReason: string | null;

  @Column({ type: 'boolean', name: 'is_flagged', default: false })
  isFlagged: boolean;

  @Column({ type: 'varchar', name: 'flag_reason', nullable: true })
  flagReason: string | null;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'driver_id' })
  driver: User;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'cashier_id' })
  cashier: User;

  @ManyToOne(() => Pump, { nullable: true })
  @JoinColumn({ name: 'pump_id' })
  pump: Pump | null;

  @ManyToOne(() => StationWorkSession, { nullable: true })
  @JoinColumn({ name: 'work_session_id' })
  workSession: StationWorkSession | null;

  @ManyToOne(() => Station, { nullable: false })
  @JoinColumn({ name: 'station_id' })
  station: Station;

  @ManyToOne(() => Organization, { nullable: true })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization | null;
}
