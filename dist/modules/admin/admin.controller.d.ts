import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { AdminUsersQueryDto } from './dto/admin-users-query.dto';
import { CreateStationOwnerDto } from './dto/create-station-owner.dto';
import { AdminDashboardResponse, AdminListUserResponse, AdminOrganizationsSummaryResponse, AdminService, AdminStationOwnerResponse, AdminStationsSummaryResponse, AdminTransactionsSummaryResponse, AdminUsersSummaryResponse } from './admin.service';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getDashboard(): Promise<AdminDashboardResponse>;
    getUsersSummary(): Promise<AdminUsersSummaryResponse>;
    getUsers(query: AdminUsersQueryDto): Promise<PaginatedResponse<AdminListUserResponse>>;
    getTransactionsSummary(): Promise<AdminTransactionsSummaryResponse>;
    getStationsSummary(): Promise<AdminStationsSummaryResponse>;
    getOrganizationsSummary(): Promise<AdminOrganizationsSummaryResponse>;
    createStationOwner(dto: CreateStationOwnerDto): Promise<AdminStationOwnerResponse>;
}
