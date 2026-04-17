import { NetworkLinkType } from '../../../common/enums/network-link-type.enum';
export declare class CreateNetworkLinkDto {
    type: NetworkLinkType;
    targetDriverId: string;
    codeUsed: string;
    sourceUserId?: string;
    sourceOrganizationId?: string;
}
