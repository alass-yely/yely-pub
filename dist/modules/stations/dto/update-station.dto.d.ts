import { AccountStatus } from '../../../common/enums/account-status.enum';
import { KycStatus } from '../../../common/enums/kyc-status.enum';
export declare class UpdateStationDto {
    name?: string;
    stationCode?: string;
    brandId?: string;
    ownerId?: string;
    rccm?: string;
    managerName?: string;
    address?: string;
    status?: AccountStatus;
    kycStatus?: KycStatus;
}
