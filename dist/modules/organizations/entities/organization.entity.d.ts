import { AppBaseEntity } from '../../../common/base/base.entity';
import { AccountStatus } from '../../../common/enums/account-status.enum';
import { KycStatus } from '../../../common/enums/kyc-status.enum';
import { User } from '../../users/entities/user.entity';
export declare class Organization extends AppBaseEntity {
    name: string;
    affiliationCode: string;
    rccm: string;
    email: string;
    vehicleCount: number | null;
    legalRepresentativeName: string | null;
    status: AccountStatus;
    kycStatus: KycStatus;
    ownerId: string;
    owner: User;
}
