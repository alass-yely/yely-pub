import { AccountStatus } from '../../../common/enums/account-status.enum';
import { KycStatus } from '../../../common/enums/kyc-status.enum';
export declare class UpdateOrganizationDto {
    name?: string;
    affiliationCode?: string;
    rccm?: string;
    legalRepresentativeName?: string;
    status?: AccountStatus;
    kycStatus?: KycStatus;
}
