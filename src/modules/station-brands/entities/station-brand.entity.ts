import { AppBaseEntity } from '../../../common/base/base.entity';
import { Column, Entity, Index } from 'typeorm';

@Entity('station_brands')
export class StationBrand extends AppBaseEntity {
  @Index('uq_station_brands_name', { unique: true })
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Index('uq_station_brands_code', { unique: true })
  @Column({ type: 'varchar', length: 40 })
  code: string;

  @Column({ type: 'decimal', name: 'cashback_rate_per_liter', precision: 12, scale: 4 })
  cashbackRatePerLiter: string;

  @Column({ type: 'boolean', name: 'is_active', default: true })
  isActive: boolean;
}
