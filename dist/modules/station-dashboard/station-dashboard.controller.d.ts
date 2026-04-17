import { PaginationQueryDto } from '../../common/dtos/pagination-query.dto';
import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { StationDashboardTransactionsQueryDto } from './dto/station-dashboard-transactions-query.dto';
import { StationDashboardDriverSummary, StationDashboardOverviewResponse, StationDashboardService, StationDashboardStaffSummary, StationDashboardTransactionSummary } from './station-dashboard.service';
export declare class StationDashboardController {
    private readonly stationDashboardService;
    constructor(stationDashboardService: StationDashboardService);
    getMeOverview(user: CurrentUserInterface): Promise<StationDashboardOverviewResponse>;
    getMeTransactions(user: CurrentUserInterface, query: StationDashboardTransactionsQueryDto): Promise<PaginatedResponse<StationDashboardTransactionSummary>>;
    getMeStaff(user: CurrentUserInterface, query: PaginationQueryDto): Promise<PaginatedResponse<StationDashboardStaffSummary>>;
    getMeDrivers(user: CurrentUserInterface, query: PaginationQueryDto): Promise<PaginatedResponse<StationDashboardDriverSummary>>;
}
