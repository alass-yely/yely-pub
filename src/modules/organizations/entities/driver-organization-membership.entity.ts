import { AppBaseEntity } from '../../../common/base/base.entity';
import { User } from '../../users/entities/user.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Organization } from './organization.entity';

@Entity('driver_organization_memberships')
export class DriverOrganizationMembership extends AppBaseEntity {
  @Index('idx_driver_organization_memberships_driver_id', ['driverId'])
  @Column({ type: 'uuid', name: 'driver_id' })
  driverId: string;

  @Index('idx_driver_organization_memberships_organization_id', [
    'organizationId',
  ])
  @Column({ type: 'uuid', name: 'organization_id' })
  organizationId: string;

  @Column({ type: 'boolean', name: 'is_active', default: true })
  isActive: boolean;

  @Column({ type: 'timestamptz', name: 'approved_at', nullable: true })
  approvedAt: Date | null;

  @Index('idx_driver_organization_memberships_approved_by_id', ['approvedById'])
  @Column({ type: 'uuid', name: 'approved_by_id', nullable: true })
  approvedById: string | null;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'driver_id' })
  driver: User;

  @ManyToOne(() => Organization, { nullable: false })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;
}
