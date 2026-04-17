import { NetworkLinkStatus } from '../../../common/enums/network-link-status.enum';
import { NetworkLinkType } from '../../../common/enums/network-link-type.enum';
export declare class ListNetworkLinksQueryDto {
    page: number;
    limit: number;
    q?: string;
    type?: NetworkLinkType;
    status?: NetworkLinkStatus;
    targetDriverId?: string;
    sourceUserId?: string;
    sourceOrganizationId?: string;
}
