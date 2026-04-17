import { AppBaseEntity } from '../../../common/base/base.entity';
import { User } from '../../users/entities/user.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Organization } from './organization.entity';

@Entity('organization_staff_assignments')
export class OrganizationStaffAssignment extends AppBaseEntity {
  @Index('idx_organization_staff_assignments_user_id', ['userId'])
  @Column({ type: 'uuid', name: 'user_id' })
  userId: string;

  @Index('idx_organization_staff_assignments_organization_id', [
    'organizationId',
  ])
  @Column({ type: 'uuid', name: 'organization_id' })
  organizationId: string;

  @Column({ type: 'boolean', name: 'is_active', default: true })
  isActive: boolean;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Organization, { nullable: false })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;
}
