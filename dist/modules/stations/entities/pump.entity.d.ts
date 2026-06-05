import { AppBaseEntity } from '../../../common/base/base.entity';
import { FuelType } from '../../../common/enums/fuel-type.enum';
import { Station } from './station.entity';
export declare class Pump extends AppBaseEntity {
    stationId: string;
    station: Station;
    label: string;
    pumpCode: string;
    fuelType: FuelType | null;
    isActive: boolean;
}
