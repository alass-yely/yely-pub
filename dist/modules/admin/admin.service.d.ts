import { Repository } from 'typeorm';
import { Organization } from '../organizations/entities/organization.entity';
import { StationBrand } from '../station-brands/entities/station-brand.entity';
import { Station } from '../stations/entities/station.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
export type AdminUsersSummaryResponse = {
    totalUsers: number;
    totalDrivers: number;
    totalCashiers: number;
    totalStationManagers: number;
    totalStationOwners: number;
    totalOrgManagers: number;
    totalOrgOwners: number;
    totalYelyAdmins: number;
    activeUsers: number;
    pendingUsers: number;
    suspendedUsers: number;
    rejectedUsers: number;
    newDriversToday: number;
    newUsersToday: number;
};
export type AdminTransactionsSummaryResponse = {
    totalTransactionsConfirmed: number;
    totalLiters: string;
    totalAmount: string;
    totalCashbackAmount: string;
    transactionsToday: number;
    litersToday: string;
    amountToday: string;
    cashbackToday: string;
};
type StationByBrandSummary = {
    stationBrandId: string;
    stationBrandName: string;
    stationBrandCode: string;
    stationCount: number;
    confirmedTransactionCount: number;
    totalLiters: string;
    totalAmount: string;
    totalCashbackAmount: string;
};
export type AdminStationsSummaryResponse = {
    totalStations: number;
    activeStations: number;
    pendingStations: number;
    suspendedStations: number;
    rejectedStations: number;
    byBrand: StationByBrandSummary[];
};
export type AdminOrganizationsSummaryResponse = {
    totalOrganizations: number;
    activeOrganizations: number;
    pendingOrganizations: number;
    suspendedOrganizations: number;
    rejectedOrganizations: number;
};
export type AdminDashboardResponse = {
    users: AdminUsersSummaryResponse;
    transactions: AdminTransactionsSummaryResponse;
    stations: AdminStationsSummaryResponse;
    organizations: AdminOrganizationsSummaryResponse;
};
export declare class AdminService {
    private readonly usersRepository;
    private readonly transactionsRepository;
    private readonly stationsRepository;
    private readonly stationBrandsRepository;
    private readonly organizationsRepository;
    constructor(usersRepository: Repository<User>, transactionsRepository: Repository<Transaction>, stationsRepository: Repository<Station>, stationBrandsRepository: Repository<StationBrand>, organizationsRepository: Repository<Organization>);
    getDashboard(): Promise<AdminDashboardResponse>;
    getUsersSummary(): Promise<AdminUsersSummaryResponse>;
    getTransactionsSummary(): Promise<AdminTransactionsSummaryResponse>;
    getStationsSummary(): Promise<AdminStationsSummaryResponse>;
    getOrganizationsSummary(): Promise<AdminOrganizationsSummaryResponse>;
    private getTodayRange;
    private toRoleCountMap;
    private toStatusCountMap;
    private toCount;
    private toDecimal;
}
export {};
