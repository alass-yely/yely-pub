import { AppBaseEntity } from '../../../common/base/base.entity';
import { AccountStatus } from '../../../common/enums/account-status.enum';
import { KycStatus } from '../../../common/enums/kyc-status.enum';
import { User } from '../../users/entities/user.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

@Entity('organizations')
@Index('idx_organizations_status', ['status'])
@Index('idx_organizations_kyc_status', ['kycStatus'])
export class Organization extends AppBaseEntity {
  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Index('uq_organizations_affiliation_code', { unique: true })
  @Column({ type: 'varchar', name: 'affiliation_code', length: 50 })
  affiliationCode: string;

  @Index('uq_organizations_rccm', { unique: true })
  @Column({ type: 'varchar', length: 80 })
  rccm: string;

  @Index('uq_organizations_email', { unique: true })
  @Column({ type: 'varchar', length: 150 })
  email: string;

  @Column({ type: 'integer', name: 'vehicle_count', nullable: true })
  vehicleCount: number | null;

  @Column({
    type: 'varchar',
    name: 'legal_representative_name',
    length: 150,
    nullable: true,
  })
  legalRepresentativeName: string | null;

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

  @Index('idx_organizations_owner_id', ['ownerId'])
  @Column({ type: 'uuid', name: 'owner_id' })
  ownerId: string;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'owner_id' })
  owner: User;
}
