import type { CurrentUser } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { DriverDashboardResponse, DriversService, DriverTransactionResponse } from './drivers.service';
import { DriverCashbackSummaryResponse } from '../cashback/cashback.service';
import { DriverReferralSummaryResponse } from '../network/network.service';
import { DriverQrLookupResponseDto } from './dto/driver-qr-lookup-response.dto';
import { DriverQrResponseDto } from './dto/driver-qr-response.dto';
import { DriverTransactionsQueryDto } from './dto/driver-transactions-query.dto';
import { DriverAffiliationResponseDto } from '../network/dto/driver-affiliation-response.dto';
import { DriverReferralBonusSummaryResponseDto } from '../network/dto/driver-referral-bonus-summary-response.dto';
export declare class DriversController {
    private readonly driversService;
    constructor(driversService: DriversService);
    getDashboard(currentUser: CurrentUser): Promise<DriverDashboardResponse>;
    getMyTransactions(currentUser: CurrentUser, query: DriverTransactionsQueryDto): Promise<PaginatedResponse<DriverTransactionResponse>>;
    getMyCashbackSummary(currentUser: CurrentUser): Promise<DriverCashbackSummaryResponse>;
    getMyQr(currentUser: CurrentUser): Promise<DriverQrResponseDto>;
    rotateMyQrToken(currentUser: CurrentUser): Promise<DriverQrResponseDto>;
    getMyAffiliation(currentUser: CurrentUser): Promise<DriverAffiliationResponseDto | null>;
    getMyReferralSummary(currentUser: CurrentUser): Promise<DriverReferralSummaryResponse>;
    getMyReferralBonusSummary(currentUser: CurrentUser): Promise<DriverReferralBonusSummaryResponseDto>;
    resolveByQrToken(qrCodeToken: string): Promise<DriverQrLookupResponseDto>;
}
