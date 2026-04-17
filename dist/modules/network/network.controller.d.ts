import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateNetworkLinkDto } from './dto/create-network-link.dto';
import { ListNetworkLinksQueryDto } from './dto/list-network-links-query.dto';
import { UpdateNetworkLinkStatusDto } from './dto/update-network-link-status.dto';
import { NetworkLinkResponse, NetworkService } from './network.service';
export declare class NetworkController {
    private readonly networkService;
    constructor(networkService: NetworkService);
    findAll(query: ListNetworkLinksQueryDto): Promise<PaginatedResponse<NetworkLinkResponse>>;
    findById(id: string): Promise<NetworkLinkResponse>;
    create(dto: CreateNetworkLinkDto): Promise<NetworkLinkResponse>;
    updateStatus(id: string, dto: UpdateNetworkLinkStatusDto): Promise<NetworkLinkResponse>;
    activate(id: string): Promise<NetworkLinkResponse>;
    reject(id: string): Promise<NetworkLinkResponse>;
}
