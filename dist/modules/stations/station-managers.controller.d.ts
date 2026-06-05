import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateStationManagerDto } from './dto/create-station-manager.dto';
import { StationManagersQueryDto } from './dto/station-managers-query.dto';
import { UpdateStationManagerAssignmentStatusDto } from './dto/update-station-manager-assignment-status.dto';
import { StationManagerAssignmentResponse, StationManagersService } from './station-managers.service';
export declare class StationManagersController {
    private readonly stationManagersService;
    constructor(stationManagersService: StationManagersService);
    createStationManager(currentUser: CurrentUserInterface, stationId: string, dto: CreateStationManagerDto): Promise<StationManagerAssignmentResponse>;
    findStationManagers(currentUser: CurrentUserInterface, stationId: string, query: StationManagersQueryDto): Promise<PaginatedResponse<StationManagerAssignmentResponse>>;
    updateStationManagerAssignmentStatus(currentUser: CurrentUserInterface, stationId: string, assignmentId: string, dto: UpdateStationManagerAssignmentStatusDto): Promise<StationManagerAssignmentResponse>;
}
