import { AppBaseEntity } from '../../../common/base/base.entity';
import { AccountStatus } from '../../../common/enums/account-status.enum';
import { KycStatus } from '../../../common/enums/kyc-status.enum';
import { User } from '../../users/entities/user.entity';
import { StationBrand } from '../../station-brands/entities/station-brand.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

@Entity('stations')
@Index('idx_stations_status', ['status'])
@Index('idx_stations_kyc_status', ['kycStatus'])
export class Station extends AppBaseEntity {
  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Index('uq_stations_station_code', { unique: true })
  @Column({ type: 'varchar', name: 'station_code', length: 50 })
  stationCode: string;

  @Column({ type: 'varchar', length: 80, nullable: true })
  rccm: string | null;

  @Column({
    type: 'varchar',
    name: 'manager_name',
    length: 150,
    nullable: true,
  })
  managerName: string | null;

  @Column({ type: 'varchar', nullable: true })
  address: string | null;

  @Column({
    type: 'enum',
    enum: AccountStatus,
    default: AccountStatus.PENDING,
  })
  status: AccountStatus;

  @Column({
    type: 'enum',
    enum: KycStatus,
    name: 'kyc_status',
    default: KycStatus.NOT_SUBMITTED,
  })
  kycStatus: KycStatus;

  @Index('idx_stations_brand_id', ['brandId'])
  @Column({ type: 'uuid', name: 'brand_id' })
  brandId: string;

  @Index('idx_stations_owner_id', ['ownerId'])
  @Column({ type: 'uuid', name: 'owner_id' })
  ownerId: string;

  @ManyToOne(() => StationBrand, { nullable: false })
  @JoinColumn({ name: 'brand_id' })
  brand: StationBrand;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'owner_id' })
  owner: User;
}
