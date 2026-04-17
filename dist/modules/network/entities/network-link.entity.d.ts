import { AppBaseEntity } from '../../../common/base/base.entity';
import { NetworkLinkStatus } from '../../../common/enums/network-link-status.enum';
import { NetworkLinkType } from '../../../common/enums/network-link-type.enum';
import { Organization } from '../../organizations/entities/organization.entity';
import { User } from '../../users/entities/user.entity';
export declare class NetworkLink extends AppBaseEntity {
    type: NetworkLinkType;
    status: NetworkLinkStatus;
    sourceUserId: string | null;
    sourceOrganizationId: string | null;
    targetDriverId: string;
    codeUsed: string;
    sourceUser: User | null;
    sourceOrganization: Organization | null;
    targetDriver: User;
}
