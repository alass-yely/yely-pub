import { AppBaseEntity } from '../../../common/base/base.entity';
import { FuelType } from '../../../common/enums/fuel-type.enum';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Station } from './station.entity';

@Entity('pumps')
@Index('idx_pumps_station_id', ['stationId'])
@Index('uq_pumps_station_id_pump_code', ['stationId', 'pumpCode'], {
  unique: true,
})
export class Pump extends AppBaseEntity {
  @Column({ type: 'uuid', name: 'station_id' })
  stationId: string;

  @ManyToOne(() => Station, { nullable: false })
  @JoinColumn({ name: 'station_id' })
  station: Station;

  @Column({ type: 'varchar', length: 100 })
  label: string;

  @Column({ type: 'varchar', name: 'pump_code', length: 30 })
  pumpCode: string;

  @Column({ type: 'varchar', name: 'fuel_type', length: 30, nullable: true })
  fuelType: FuelType | null;

  @Column({ type: 'boolean', name: 'is_active', default: true })
  isActive: boolean;
}
