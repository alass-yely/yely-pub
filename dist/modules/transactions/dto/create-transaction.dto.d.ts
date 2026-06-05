import { FuelType } from '../../../common/enums/fuel-type.enum';
export declare class CreateTransactionDto {
    driverId?: string;
    driverQrCodeToken?: string;
    stationId?: string;
    liters: number;
    amount: number;
    fuelType: FuelType;
    pumpPhotoUrl: string;
    organizationId?: string;
}
