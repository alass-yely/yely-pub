import { AdminDashboardResponse, AdminOrganizationsSummaryResponse, AdminService, AdminStationsSummaryResponse, AdminTransactionsSummaryResponse, AdminUsersSummaryResponse } from './admin.service';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getDashboard(): Promise<AdminDashboardResponse>;
    getUsersSummary(): Promise<AdminUsersSummaryResponse>;
    getTransactionsSummary(): Promise<AdminTransactionsSummaryResponse>;
    getStationsSummary(): Promise<AdminStationsSummaryResponse>;
    getOrganizationsSummary(): Promise<AdminOrganizationsSummaryResponse>;
}
