import { AppBaseEntity } from '../../../common/base/base.entity';
import { AccountStatus } from '../../../common/enums/account-status.enum';
import { UserRole } from '../../../common/enums/user-role.enum';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

@Entity('users')
@Index('idx_users_role', ['role'])
@Index('idx_users_status', ['status'])
export class User extends AppBaseEntity {
  @Index('uq_users_phone', { unique: true })
  @Column({ type: 'varchar', length: 20 })
  phone: string;

  @Index('uq_users_email', { unique: true })
  @Column({ type: 'varchar', length: 150, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', name: 'pin_hash' })
  pinHash: string;

  @Column({ type: 'varchar', name: 'first_name', length: 100 })
  firstName: string;

  @Column({ type: 'varchar', name: 'last_name', length: 100 })
  lastName: string;

  @Column({ type: 'enum', enum: UserRole })
  role: UserRole;

  @Column({
    type: 'enum',
    enum: AccountStatus,
    default: AccountStatus.PENDING,
  })
  status: AccountStatus;

  @Column({ type: 'boolean', name: 'is_phone_verified', default: false })
  isPhoneVerified: boolean;

  @Column({ type: 'varchar', name: 'qr_code_token', nullable: true })
  qrCodeToken: string | null;

  @Index('uq_users_referral_code', { unique: true })
  @Column({
    type: 'varchar',
    name: 'referral_code',
    length: 50,
    nullable: true,
  })
  referralCode: string | null;

  @Column({ type: 'timestamptz', name: 'last_login_at', nullable: true })
  lastLoginAt: Date | null;

  @Index('idx_users_activated_by_id', ['activatedById'])
  @Column({ type: 'uuid', name: 'activated_by_id', nullable: true })
  activatedById: string | null;

  @Column({ type: 'timestamptz', name: 'activated_at', nullable: true })
  activatedAt: Date | null;

  @Column({ type: 'timestamptz', name: 'suspended_at', nullable: true })
  suspendedAt: Date | null;

  @Column({ type: 'boolean', name: 'is_test_account', default: false })
  isTestAccount: boolean;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'activated_by_id' })
  activatedBy: User | null;
}
