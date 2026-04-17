import { NetworkPublicAffiliationPreviewResponse, NetworkPublicReferralPreviewResponse, NetworkService } from './network.service';
export declare class NetworkPublicController {
    private readonly networkService;
    constructor(networkService: NetworkService);
    previewReferral(code: string): Promise<NetworkPublicReferralPreviewResponse>;
    previewAffiliation(code: string): Promise<NetworkPublicAffiliationPreviewResponse>;
}
