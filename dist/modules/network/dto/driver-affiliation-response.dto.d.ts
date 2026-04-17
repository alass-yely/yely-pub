import { AccountStatus } from '../../../common/enums/account-status.enum';
import { NetworkLinkStatus } from '../../../common/enums/network-link-status.enum';
import { NetworkLinkType } from '../../../common/enums/network-link-type.enum';
export declare class DriverAffiliationOrganizationDto {
    id: string;
    name: string;
    affiliationCode: string;
    status: AccountStatus;
}
export declare class DriverAffiliationMembershipDto {
    id: string;
    organizationId: string;
    driverId: string;
    isActive: boolean;
    approvedAt: Date | null;
}
export declare class DriverAffiliationNetworkLinkDto {
    id: string;
    type: NetworkLinkType;
    status: NetworkLinkStatus;
    codeUsed: string;
}
export declare class DriverAffiliationResponseDto {
    organization: DriverAffiliationOrganizationDto;
    membership: DriverAffiliationMembershipDto | null;
    networkLink: DriverAffiliationNetworkLinkDto | null;
}
