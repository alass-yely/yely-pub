import { AppBaseEntity } from '../../../common/base/base.entity';
import { User } from '../../users/entities/user.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Station } from './station.entity';

@Entity('station_staff_assignments')
export class StationStaffAssignment extends AppBaseEntity {
  @Index('idx_station_staff_assignments_user_id', ['userId'])
  @Column({ type: 'uuid', name: 'user_id' })
  userId: string;

  @Index('idx_station_staff_assignments_station_id', ['stationId'])
  @Column({ type: 'uuid', name: 'station_id' })
  stationId: string;

  @Column({ type: 'boolean', name: 'is_active', default: true })
  isActive: boolean;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Station, { nullable: false })
  @JoinColumn({ name: 'station_id' })
  station: Station;
}
