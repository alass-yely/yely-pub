import { FuelType } from '../../../common/enums/fuel-type.enum';
export declare class CreatePumpDto {
    label: string;
    pumpCode: string;
    fuelType?: FuelType;
}
