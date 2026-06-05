import { DataSource, Repository } from 'typeorm';
import { UserRole } from '../../common/enums/user-role.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { DriverOrganizationMembership } from '../organizations/entities/driver-organization-membership.entity';
import { OrganizationStaffAssignment } from '../organizations/entities/organization-staff-assignment.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { Station } from '../stations/entities/station.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { CreateOrganizationManagerDto } from './dto/create-organization-manager.dto';
import { OrganizationDashboardTransactionsQueryDto } from './dto/organization-dashboard-transactions-query.dto';
import { UpdateOrganizationMeProfileDto } from './dto/update-organization-me-profile.dto';
type OrganizationMinimal = {
    id: string;
    name: string;
    affiliationCode: string;
    status: Organization['status'];
};
type OverviewMetrics = {
    totalDrivers: number;
    activeDrivers: number;
    totalTransactions: number;
    totalLiters: DecimalString;
    totalAmount: DecimalString;
    totalCashbackAmount: DecimalString;
};
export type DecimalString = string;
export type OrganizationDashboardDriverSummary = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    status: User['status'];
    affiliatedAt: Date;
};
type DashboardStationSummary = {
    id: string;
    name: string;
    stationCode: string;
    status: Station['status'];
};
export type OrganizationDashboardTransactionSummary = {
    id: string;
    reference: string;
    liters: DecimalString;
    amount: DecimalString;
    cashbackAmount: DecimalString;
    fuelType: Transaction['fuelType'];
    status: Transaction['status'];
    confirmedAt: Date | null;
    driver: {
        id: string;
        firstName: string;
        lastName: string;
        phone: string;
    };
    station: DashboardStationSummary;
};
export type OrganizationDashboardStaffSummary = {
    assignmentId: string;
    user: {
        id: string;
        firstName: string;
        lastName: string;
        phone: string;
        role: UserRole;
        status: User['status'];
    };
    isActive: boolean;
    createdAt: Date;
};
export type OrganizationDashboardOverviewResponse = {
    organization: OrganizationMinimal;
    metrics: OverviewMetrics;
    recentTransactions: OrganizationDashboardTransactionSummary[];
    recentDrivers: OrganizationDashboardDriverSummary[];
};
export type OrganizationMeDashboardOverviewResponse = {
    organizationId: string;
    organizationName: string;
    affiliationCode: string;
    totalDrivers: number;
    totalManagers: number;
};
export type OrganizationMeDashboardDriverItem = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    status: User['status'];
    affiliatedAt: Date;
    lastActivityAt: Date | null;
};
export type OrganizationMeDashboardDriversResponse = {
    items: OrganizationMeDashboardDriverItem[];
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
};
export type OrganizationMeDashboardStaffItem = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    email: string | null;
    status: User['status'];
    createdAt: Date;
};
export type OrganizationMeDashboardStaffResponse = {
    items: OrganizationMeDashboardStaffItem[];
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
};
export type OrganizationMeProfileResponse = {
    firstName: string;
    lastName: string;
    phone: string;
    email: string | null;
};
export type OrganizationMeManagerResponse = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    email: string | null;
    status: User['status'];
    role: User['role'];
    createdAt: Date;
};
export declare class OrganizationDashboardService {
    private readonly organizationsRepository;
    private readonly usersRepository;
    private readonly driverMembershipsRepository;
    private readonly organizationAssignmentsRepository;
    private readonly transactionsRepository;
    private readonly dataSource;
    constructor(organizationsRepository: Repository<Organization>, usersRepository: Repository<User>, driverMembershipsRepository: Repository<DriverOrganizationMembership>, organizationAssignmentsRepository: Repository<OrganizationStaffAssignment>, transactionsRepository: Repository<Transaction>, dataSource: DataSource);
    getMeOverview(userId: string, role: UserRole): Promise<OrganizationDashboardOverviewResponse>;
    getMeDrivers(userId: string, role: UserRole, page: number, limit: number): Promise<PaginatedResponse<OrganizationDashboardDriverSummary>>;
    getMeTransactions(userId: string, role: UserRole, query: OrganizationDashboardTransactionsQueryDto): Promise<PaginatedResponse<OrganizationDashboardTransactionSummary>>;
    getMeStaff(userId: string, role: UserRole, page: number, limit: number): Promise<PaginatedResponse<OrganizationDashboardStaffSummary>>;
    getOrganizationsMeDashboardOverview(userId: string, role: UserRole): Promise<OrganizationMeDashboardOverviewResponse>;
    getOrganizationsMeDashboardDrivers(userId: string, role: UserRole, page: number, pageSize: number): Promise<OrganizationMeDashboardDriversResponse>;
    getOrganizationsMeDashboardStaff(userId: string, role: UserRole, page: number, pageSize: number): Promise<OrganizationMeDashboardStaffResponse>;
    getOrganizationMeProfile(userId: string, role: UserRole): Promise<OrganizationMeProfileResponse>;
    updateOrganizationMeProfile(userId: string, role: UserRole, dto: UpdateOrganizationMeProfileDto): Promise<OrganizationMeProfileResponse>;
    createOrganizationManager(userId: string, role: UserRole, dto: CreateOrganizationManagerDto): Promise<OrganizationMeManagerResponse>;
    private resolveOrganizationForUser;
    private toOrganizationMinimal;
    private toDriverSummary;
    private toStationSummary;
    private toTransactionSummary;
    private toStaffSummary;
    private normalizePhone;
    private generateTemporaryPin;
    private startOfDay;
    private endOfDay;
    private toCount;
    private toDecimal;
}
export {};
