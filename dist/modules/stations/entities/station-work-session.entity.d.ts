import { AppBaseEntity } from '../../../common/base/base.entity';
import { StationWorkSessionStatus } from '../../../common/enums/station-work-session-status.enum';
import { User } from '../../users/entities/user.entity';
import { Pump } from './pump.entity';
import { Station } from './station.entity';
export declare class StationWorkSession extends AppBaseEntity {
    stationId: string;
    pumpId: string;
    userId: string;
    status: StationWorkSessionStatus;
    openedAt: Date;
    closedAt: Date | null;
    station: Station;
    pump: Pump;
    user: User;
}
