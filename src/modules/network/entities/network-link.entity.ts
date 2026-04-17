import { AppBaseEntity } from '../../../common/base/base.entity';
import { NetworkLinkStatus } from '../../../common/enums/network-link-status.enum';
import { NetworkLinkType } from '../../../common/enums/network-link-type.enum';
import { Organization } from '../../organizations/entities/organization.entity';
import { User } from '../../users/entities/user.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

@Entity('network_links')
@Index('idx_network_links_type', ['type'])
@Index('idx_network_links_status', ['status'])
export class NetworkLink extends AppBaseEntity {
  @Column({ type: 'enum', enum: NetworkLinkType })
  type: NetworkLinkType;

  @Column({
    type: 'enum',
    enum: NetworkLinkStatus,
    default: NetworkLinkStatus.PENDING,
  })
  status: NetworkLinkStatus;

  @Index('idx_network_links_source_user_id', ['sourceUserId'])
  @Column({ type: 'uuid', name: 'source_user_id', nullable: true })
  sourceUserId: string | null;

  @Index('idx_network_links_source_organization_id', ['sourceOrganizationId'])
  @Column({ type: 'uuid', name: 'source_organization_id', nullable: true })
  sourceOrganizationId: string | null;

  @Index('idx_network_links_target_driver_id', ['targetDriverId'])
  @Column({ type: 'uuid', name: 'target_driver_id' })
  targetDriverId: string;

  @Column({ type: 'varchar', name: 'code_used', length: 50 })
  codeUsed: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'source_user_id' })
  sourceUser: User | null;

  @ManyToOne(() => Organization, { nullable: true })
  @JoinColumn({ name: 'source_organization_id' })
  sourceOrganization: Organization | null;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'target_driver_id' })
  targetDriver: User;
}
