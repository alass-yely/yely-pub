import { AppBaseEntity } from '../../../common/base/base.entity';
import { User } from '../../users/entities/user.entity';
import { Station } from './station.entity';
export declare class StationStaffAssignment extends AppBaseEntity {
    userId: string;
    stationId: string;
    isActive: boolean;
    user: User;
    station: Station;
}
