import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateStationCashierDto } from './dto/create-station-cashier.dto';
import { StationCashiersQueryDto } from './dto/station-cashiers-query.dto';
import { UpdateStationCashierAssignmentStatusDto } from './dto/update-station-cashier-assignment-status.dto';
import { StationCashierAssignmentResponse, StationCashiersService } from './station-cashiers.service';
export declare class StationCashiersController {
    private readonly stationCashiersService;
    constructor(stationCashiersService: StationCashiersService);
    createStationCashier(currentUser: CurrentUserInterface, stationId: string, dto: CreateStationCashierDto): Promise<StationCashierAssignmentResponse>;
    findStationCashiers(currentUser: CurrentUserInterface, stationId: string, query: StationCashiersQueryDto): Promise<PaginatedResponse<StationCashierAssignmentResponse>>;
    updateStationCashierAssignmentStatus(currentUser: CurrentUserInterface, stationId: string, assignmentId: string, dto: UpdateStationCashierAssignmentStatusDto): Promise<StationCashierAssignmentResponse>;
}
