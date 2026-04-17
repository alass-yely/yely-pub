import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { ApplyAffiliationCodeDto } from './dto/apply-affiliation-code.dto';
import { ApplyAffiliationResultDto } from './dto/apply-affiliation-result.dto';
import { NetworkService } from './network.service';
export declare class NetworkAffiliationsController {
    private readonly networkService;
    constructor(networkService: NetworkService);
    applyAffiliationCode(currentUser: CurrentUserInterface, dto: ApplyAffiliationCodeDto): Promise<ApplyAffiliationResultDto>;
}
