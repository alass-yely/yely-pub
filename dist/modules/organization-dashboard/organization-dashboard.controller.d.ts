import { PaginationQueryDto } from '../../common/dtos/pagination-query.dto';
import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { OrganizationDashboardTransactionsQueryDto } from './dto/organization-dashboard-transactions-query.dto';
import { OrganizationDashboardDriverSummary, OrganizationDashboardOverviewResponse, OrganizationDashboardStaffSummary, OrganizationDashboardService, OrganizationDashboardTransactionSummary } from './organization-dashboard.service';
export declare class OrganizationDashboardController {
    private readonly organizationDashboardService;
    constructor(organizationDashboardService: OrganizationDashboardService);
    getMeOverview(user: CurrentUserInterface): Promise<OrganizationDashboardOverviewResponse>;
    getMeDrivers(user: CurrentUserInterface, query: PaginationQueryDto): Promise<PaginatedResponse<OrganizationDashboardDriverSummary>>;
    getMeTransactions(user: CurrentUserInterface, query: OrganizationDashboardTransactionsQueryDto): Promise<PaginatedResponse<OrganizationDashboardTransactionSummary>>;
    getMeStaff(user: CurrentUserInterface, query: PaginationQueryDto): Promise<PaginatedResponse<OrganizationDashboardStaffSummary>>;
}
