import { Repository } from 'typeorm';
import { UserRole } from '../../common/enums/user-role.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { Transaction } from '../transactions/entities/transaction.entity';
import { StationStaffAssignment } from '../stations/entities/station-staff-assignment.entity';
import { Station } from '../stations/entities/station.entity';
import { User } from '../users/entities/user.entity';
import { StationDashboardTransactionsQueryDto } from './dto/station-dashboard-transactions-query.dto';
export type DecimalString = string;
type StationMinimal = {
    id: string;
    name: string;
    stationCode: string;
    status: Station['status'];
    brand: {
        id: string;
        name: string;
        code: string;
        cashbackRatePerLiter: DecimalString;
        isActive: boolean;
    } | null;
};
type OverviewMetrics = {
    totalTransactions: number;
    confirmedTransactions: number;
    totalLiters: DecimalString;
    totalAmount: DecimalString;
    totalCashbackAmount: DecimalString;
    activeStaff: number;
    activeDrivers: number;
};
type TodayMetrics = {
    transactions: number;
    liters: DecimalString;
    amount: DecimalString;
    cashbackAmount: DecimalString;
};
export type StationDashboardTransactionSummary = {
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
    organization: {
        id: string;
        name: string;
        affiliationCode: string;
        status: Transaction['organization'] extends null ? never : NonNullable<Transaction['organization']>['status'];
    } | null;
};
export type StationDashboardStaffSummary = {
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
export type StationDashboardDriverSummary = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    status: User['status'];
    lastTransactionAt: Date | null;
};
export type StationDashboardOverviewResponse = {
    station: StationMinimal;
    metrics: OverviewMetrics;
    today: TodayMetrics;
    recentTransactions: StationDashboardTransactionSummary[];
};
export declare class StationDashboardService {
    private readonly stationsRepository;
    private readonly stationAssignmentsRepository;
    private readonly transactionsRepository;
    constructor(stationsRepository: Repository<Station>, stationAssignmentsRepository: Repository<StationStaffAssignment>, transactionsRepository: Repository<Transaction>);
    getMeOverview(userId: string, role: UserRole): Promise<StationDashboardOverviewResponse>;
    getMeTransactions(userId: string, role: UserRole, query: StationDashboardTransactionsQueryDto): Promise<PaginatedResponse<StationDashboardTransactionSummary>>;
    getMeStaff(userId: string, role: UserRole, page: number, limit: number): Promise<PaginatedResponse<StationDashboardStaffSummary>>;
    getMeDrivers(userId: string, role: UserRole, page: number, limit: number): Promise<PaginatedResponse<StationDashboardDriverSummary>>;
    private resolveStationForUser;
    private toStationMinimal;
    private toTransactionSummary;
    private toStaffSummary;
    private startOfDay;
    private endOfDay;
    private toCount;
    private toDecimal;
    private toDate;
}
export {};
