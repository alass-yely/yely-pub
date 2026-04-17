import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateCashbackEntryDto } from './dto/create-cashback-entry.dto';
import { CashbackListQueryDto } from './dto/cashback-list-query.dto';
import { BrandCashbackSummaryResponse, CashbackEntryResponse, CashbackService, DriverCashbackSummaryResponse, StationCashbackSummaryResponse } from './cashback.service';
export declare class CashbackController {
    private readonly cashbackService;
    constructor(cashbackService: CashbackService);
    createEntry(dto: CreateCashbackEntryDto): Promise<CashbackEntryResponse>;
    findAll(query: CashbackListQueryDto): Promise<PaginatedResponse<CashbackEntryResponse>>;
    findById(id: string): Promise<CashbackEntryResponse>;
    getDriverSummary(driverId: string): Promise<DriverCashbackSummaryResponse>;
    getBrandSummary(stationBrandId: string): Promise<BrandCashbackSummaryResponse>;
    getStationSummary(stationId: string): Promise<StationCashbackSummaryResponse>;
}
