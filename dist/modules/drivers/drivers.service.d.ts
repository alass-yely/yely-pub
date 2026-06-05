import { Repository } from 'typeorm';
import type { CurrentUser } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CashbackService, DriverCashbackSummaryResponse } from '../cashback/cashback.service';
import { DriverReferralSummaryResponse, DriverAffiliationResponse, DriverReferralBonusSummaryResponse, NetworkService } from '../network/network.service';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { DriverTransactionsQueryDto } from './dto/driver-transactions-query.dto';
type DriverProfileSummary = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: User['role'];
    status: User['status'];
};
type TransactionStationSummary = {
    id: string;
    name: string;
    stationCode: string;
    brand: {
        id: string;
        name: string;
        code: string;
    };
};
export type DriverTransactionResponse = {
    id: string;
    reference: string;
    liters: string;
    amount: string;
    fuelType: Transaction['fuelType'];
    cashbackAmount: string;
    status: Transaction['status'];
    confirmedAt: Date | null;
    station: TransactionStationSummary;
};
export type DriverQrResponse = {
    driverId: string;
    qrCodeToken: string | null;
};
export type DriverDashboardResponse = {
    driver: DriverProfileSummary;
    qr: {
        token: string | null;
    };
    cashback: DriverCashbackSummaryResponse;
    recentTransactions: DriverTransactionResponse[];
};
export type DriverQrLookupResponse = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: User['role'];
    status: User['status'];
    qrCodeToken: string | null;
};
export declare class DriversService {
    private readonly usersRepository;
    private readonly transactionsRepository;
    private readonly cashbackService;
    private readonly networkService;
    constructor(usersRepository: Repository<User>, transactionsRepository: Repository<Transaction>, cashbackService: CashbackService, networkService: NetworkService);
    getDashboard(currentUser: CurrentUser): Promise<DriverDashboardResponse>;
    getMyTransactions(currentUser: CurrentUser, query: DriverTransactionsQueryDto): Promise<PaginatedResponse<DriverTransactionResponse>>;
    getMyCashbackSummary(currentUser: CurrentUser): Promise<DriverCashbackSummaryResponse>;
    getMyQr(currentUser: CurrentUser): Promise<DriverQrResponse>;
    rotateMyQrToken(currentUser: CurrentUser): Promise<DriverQrResponse>;
    resolveByQrToken(qrCodeToken: string): Promise<DriverQrLookupResponse>;
    getMyAffiliation(currentUser: CurrentUser): Promise<DriverAffiliationResponse | null>;
    getMyReferralSummary(currentUser: CurrentUser): Promise<DriverReferralSummaryResponse>;
    getMyReferralBonusSummary(currentUser: CurrentUser): Promise<DriverReferralBonusSummaryResponse>;
    private ensureDriver;
    private getDriverByIdOrThrow;
    private getActiveDriverByIdOrThrow;
    private generateUniqueQrCodeToken;
    private buildQrCodeTokenCandidate;
    private getRecentTransactionsByDriverId;
    private getPaginatedTransactionsByDriverId;
    private startOfDay;
    private endOfDay;
    private toDriverProfile;
    private toTransactionResponse;
}
export {};
