import { ListQueryDto } from '../../common/dto/list-query.dto';
import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateStationDto } from './dto/create-station.dto';
import { CreateMyStationDto } from './dto/create-my-station.dto';
import { MyStationsQueryDto } from './dto/my-stations-query.dto';
import { UpdateMyStationDto } from './dto/update-my-station.dto';
import { UpdateStationDto } from './dto/update-station.dto';
import { StationDashboardResponse, StationDashboardTransactionResponse, StationResponse, StationsService } from './stations.service';
export declare class StationsController {
    private readonly stationsService;
    constructor(stationsService: StationsService);
    createMyStation(currentUser: CurrentUserInterface, dto: CreateMyStationDto): Promise<StationResponse>;
    findMyStations(currentUser: CurrentUserInterface, query: MyStationsQueryDto): Promise<PaginatedResponse<StationResponse>>;
    findMyStationById(currentUser: CurrentUserInterface, stationId: string): Promise<StationResponse>;
    updateMyStation(currentUser: CurrentUserInterface, stationId: string, dto: UpdateMyStationDto): Promise<StationResponse>;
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
