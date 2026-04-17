import { AppBaseEntity } from '../../../common/base/base.entity';
import { Column, Entity, Index } from 'typeorm';

@Entity('organization_leads')
@Index('idx_organization_leads_status', ['status'])
export class OrganizationLead extends AppBaseEntity {
  @Column({ type: 'varchar', name: 'organization_name', length: 150 })
  organizationName: string;

  @Column({ type: 'varchar', name: 'contact_name', length: 150 })
  contactName: string;

  @Column({ type: 'varchar', length: 30 })
  phone: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  email: string | null;

  @Column({ type: 'integer', name: 'fleet_size', nullable: true })
  fleetSize: number | null;

  @Column({ type: 'varchar', length: 30, default: 'RECEIVED' })
  status: string;
}

