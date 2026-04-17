import { ListQueryDto } from '../../common/dto/list-query.dto';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateStationDto } from './dto/create-station.dto';
import { UpdateStationDto } from './dto/update-station.dto';
import { StationDashboardResponse, StationDashboardTransactionResponse, StationResponse, StationsService } from './stations.service';
export declare class StationsController {
    private readonly stationsService;
    constructor(stationsService: StationsService);
    findAll(query: ListQueryDto): Promise<PaginatedResponse<StationResponse>>;
    findById(id: string): Promise<StationResponse>;
    getDashboard(id: string): Promise<StationDashboardResponse>;
    getTodayTransactions(id: string): Promise<StationDashboardTransactionResponse[]>;
    getTransactions(id: string): Promise<StationDashboardTransactionResponse[]>;
    create(dto: CreateStationDto): Promise<StationResponse>;
    update(id: string, dto: UpdateStationDto): Promise<StationResponse>;
    activate(id: string): Promise<StationResponse>;
    suspend(id: string): Promise<StationResponse>;
}
