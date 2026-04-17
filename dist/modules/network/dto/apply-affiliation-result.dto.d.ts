import { AccountStatus } from '../../../common/enums/account-status.enum';
import { UserRole } from '../../../common/enums/user-role.enum';
import { DriverAffiliationMembershipDto, DriverAffiliationNetworkLinkDto, DriverAffiliationOrganizationDto } from './driver-affiliation-response.dto';
export declare class ApplyAffiliationDriverDto {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: UserRole;
    status: AccountStatus;
}
export declare class ApplyAffiliationResultDto {
    driver: ApplyAffiliationDriverDto;
    organization: DriverAffiliationOrganizationDto;
    networkLink: DriverAffiliationNetworkLinkDto;
    membership: DriverAffiliationMembershipDto;
    alreadyActive: boolean;
}
