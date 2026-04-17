import { AppBaseEntity } from '../../../common/base/base.entity';
import { AccountStatus } from '../../../common/enums/account-status.enum';
import { KycStatus } from '../../../common/enums/kyc-status.enum';
import { User } from '../../users/entities/user.entity';
import { StationBrand } from '../../station-brands/entities/station-brand.entity';
export declare class Station extends AppBaseEntity {
    name: string;
    stationCode: string;
    rccm: string | null;
    managerName: string | null;
    address: string | null;
    status: AccountStatus;
    kycStatus: KycStatus;
    brandId: string;
    ownerId: string;
    brand: StationBrand;
    owner: User;
}
