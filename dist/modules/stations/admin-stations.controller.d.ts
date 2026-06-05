import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { AdminStationsQueryDto } from './dto/admin-stations-query.dto';
import { UpdateStationStatusDto } from './dto/update-station-status.dto';
import { StationResponse, StationsService } from './stations.service';
export declare class AdminStationsController {
    private readonly stationsService;
    constructor(stationsService: StationsService);
    findAllAdminStations(query: AdminStationsQueryDto): Promise<PaginatedResponse<StationResponse>>;
    updateStationStatusByAdmin(stationId: string, dto: UpdateStationStatusDto): Promise<StationResponse>;
}
