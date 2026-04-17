import { Repository } from 'typeorm';
import { ListQueryDto } from '../../common/dto/list-query.dto';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { AuditLog } from '../audit-logs/entities/audit-log.entity';
import { StationBrand } from '../station-brands/entities/station-brand.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { UsersService } from '../users/users.service';
import { CreateStationDto } from './dto/create-station.dto';
import { UpdateStationDto } from './dto/update-station.dto';
import { Station } from './entities/station.entity';
type StationBrandSummary = {
    id: string;
    name: string;
    code: string;
    cashbackRatePerLiter: string;
    isActive: boolean;
};
type StationOwnerSummary = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: UserRole;
    status: AccountStatus;
};
export type StationResponse = {
    id: string;
    name: string;
    stationCode: string;
    rccm: string | null;
    managerName: string | null;
    address: string | null;
    status: Station['status'];
    kycStatus: Station['kycStatus'];
    brand: StationBrandSummary;
    owner: StationOwnerSummary;
    createdAt: Date;
    updatedAt: Date;
};
type StationDashboardTransactionActor = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
};
type StationDashboardCashier = StationDashboardTransactionActor & {
    role: UserRole;
};
export type StationDashboardTransactionResponse = {
    id: string;
    reference: string;
    liters: string;
    amount: string;
    fuelType: Transaction['fuelType'];
    cashbackAmount: string;
    status: Transaction['status'];
    confirmedAt: Date | null;
    driver: StationDashboardTransactionActor;
    cashier: StationDashboardCashier;
};
type StationDashboardTotals = {
    transactionCount: number;
    totalLiters: string;
    totalAmount: string;
    totalCashbackAmount: string;
};
export type StationDashboardResponse = {
    station: {
        id: string;
        name: string;
        stationCode: string;
        status: Station['status'];
        brand: StationBrandSummary;
    };
    today: StationDashboardTotals;
    overall: StationDashboardTotals;
    recentTransactions: StationDashboardTransactionResponse[];
};
export declare class StationsService {
    private readonly stationsRepository;
    private readonly stationBrandsRepository;
    private readonly transactionsRepository;
    private readonly auditLogsRepository;
    private readonly usersService;
    constructor(stationsRepository: Repository<Station>, stationBrandsRepository: Repository<StationBrand>, transactionsRepository: Repository<Transaction>, auditLogsRepository: Repository<AuditLog>, usersService: UsersService);
    findAll(query: ListQueryDto): Promise<PaginatedResponse<StationResponse>>;
    findById(id: string): Promise<StationResponse>;
    create(dto: CreateStationDto): Promise<StationResponse>;
    update(id: string, dto: UpdateStationDto): Promise<StationResponse>;
    activate(id: string): Promise<StationResponse>;
    suspend(id: string): Promise<StationResponse>;
    getDashboard(stationId: string): Promise<StationDashboardResponse>;
    getTodayTransactions(stationId: string): Promise<StationDashboardTransactionResponse[]>;
    getTransactions(stationId: string): Promise<StationDashboardTransactionResponse[]>;
    private ensureUniqueStationCode;
    private validateBrand;
    private validateOwner;
    private toResponse;
    private getStationWithBrandOrThrow;
    private findConfirmedTransactions;
    private toStationDashboardTransactionResponse;
    private toDashboardTotals;
    private toCount;
    private toDecimal;
    private logAudit;
}
export {};
