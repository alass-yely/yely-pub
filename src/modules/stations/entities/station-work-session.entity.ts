import { AppBaseEntity } from '../../../common/base/base.entity';
import { StationWorkSessionStatus } from '../../../common/enums/station-work-session-status.enum';
import { User } from '../../users/entities/user.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Pump } from './pump.entity';
import { Station } from './station.entity';

@Entity('station_work_sessions')
@Index('idx_station_work_sessions_station_id', ['stationId'])
@Index('idx_station_work_sessions_pump_id', ['pumpId'])
@Index('idx_station_work_sessions_user_id', ['userId'])
@Index('idx_station_work_sessions_status', ['status'])
@Index('idx_station_work_sessions_opened_at', ['openedAt'])
export class StationWorkSession extends AppBaseEntity {
  @Column({ type: 'uuid', name: 'station_id' })
  stationId: string;

  @Column({ type: 'uuid', name: 'pump_id' })
  pumpId: string;

  @Column({ type: 'uuid', name: 'user_id' })
  userId: string;

  @Column({ type: 'varchar', length: 20, default: StationWorkSessionStatus.OPEN })
  status: StationWorkSessionStatus;

  @Column({ type: 'timestamptz', name: 'opened_at' })
  openedAt: Date;

  @Column({ type: 'timestamptz', name: 'closed_at', nullable: true })
  closedAt: Date | null;

  @ManyToOne(() => Station, { nullable: false })
  @JoinColumn({ name: 'station_id' })
  station: Station;

  @ManyToOne(() => Pump, { nullable: false })
  @JoinColumn({ name: 'pump_id' })
  pump: Pump;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
