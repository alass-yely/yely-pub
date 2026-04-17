import { AppBaseEntity } from '../../../common/base/base.entity';
import { CashbackSource } from '../../../common/enums/cashback-source.enum';
import { StationBrand } from '../../station-brands/entities/station-brand.entity';
import { Station } from '../../stations/entities/station.entity';
import { Transaction } from '../../transactions/entities/transaction.entity';
import { User } from '../../users/entities/user.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

@Entity('cashback_entries')
@Index('idx_cashback_entries_source', ['source'])
export class CashbackEntry extends AppBaseEntity {
  @Index('idx_cashback_entries_driver_id', ['driverId'])
  @Column({ type: 'uuid', name: 'driver_id' })
  driverId: string;

  @Index('idx_cashback_entries_station_id', ['stationId'])
  @Column({ type: 'uuid', name: 'station_id' })
  stationId: string;

  @Index('idx_cashback_entries_station_brand_id', ['stationBrandId'])
  @Column({ type: 'uuid', name: 'station_brand_id' })
  stationBrandId: string;

  @Index('uq_cashback_entries_transaction_id', ['transactionId'], {
    unique: true,
  })
  @Column({ type: 'uuid', name: 'transaction_id' })
  transactionId: string;

  @Column({
    type: 'enum',
    enum: CashbackSource,
    default: CashbackSource.TRANSACTION,
  })
  source: CashbackSource;

  @Column({ type: 'decimal', precision: 12, scale: 3 })
  liters: string;

  @Column({ type: 'decimal', precision: 12, scale: 4 })
  rate: string;

  @Column({ type: 'decimal', precision: 14, scale: 2 })
  amount: string;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'driver_id' })
  driver: User;

  @ManyToOne(() => Station, { nullable: false })
  @JoinColumn({ name: 'station_id' })
  station: Station;

  @ManyToOne(() => StationBrand, { nullable: false })
  @JoinColumn({ name: 'station_brand_id' })
  stationBrand: StationBrand;

  @ManyToOne(() => Transaction, { nullable: false })
  @JoinColumn({ name: 'transaction_id' })
  transaction: Transaction;
}
