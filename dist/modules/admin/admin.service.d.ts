import { Repository } from 'typeorm';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { DriverOrganizationMembership } from '../organizations/entities/driver-organization-membership.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { StationBrand } from '../station-brands/entities/station-brand.entity';
import { Station } from '../stations/entities/station.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { AdminUsersQueryDto } from './dto/admin-users-query.dto';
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
export type AdminListUserResponse = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: UserRole;
    status: AccountStatus;
    createdAt: Date;
    affiliatedAt?: Date | null;
    organization?: {
        id: string;
        name: string;
    };
};
export type AdminStationOwnerResponse = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: UserRole;
    status: AccountStatus;
    createdAt: Date;
};
export declare class AdminService {
    private readonly usersRepository;
    private readonly transactionsRepository;
    private readonly stationsRepository;
    private readonly stationBrandsRepository;
    private readonly organizationsRepository;
    private readonly driverMembershipsRepository;
    constructor(usersRepository: Repository<User>, transactionsRepository: Repository<Transaction>, stationsRepository: Repository<Station>, stationBrandsRepository: Repository<StationBrand>, organizationsRepository: Repository<Organization>, driverMembershipsRepository: Repository<DriverOrganizationMembership>);
    getDashboard(): Promise<AdminDashboardResponse>;
    getUsersSummary(): Promise<AdminUsersSummaryResponse>;
    findAllUsers(query: AdminUsersQueryDto): Promise<PaginatedResponse<AdminListUserResponse>>;
    getTransactionsSummary(): Promise<AdminTransactionsSummaryResponse>;
    getStationsSummary(): Promise<AdminStationsSummaryResponse>;
    getOrganizationsSummary(): Promise<AdminOrganizationsSummaryResponse>;
    createStationOwner(dto: {
        firstName: string;
        lastName: string;
        phone: string;
        pin: string;
    }): Promise<AdminStationOwnerResponse>;
    private getTodayRange;
    private toRoleCountMap;
    private toStatusCountMap;
    private toCount;
    private toDecimal;
    private toAdminListUserResponse;
    private toAdminStationOwnerResponse;
}
export {};
