import { Repository } from 'typeorm';
import { CashbackSource } from '../../common/enums/cashback-source.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { StationBrand } from '../station-brands/entities/station-brand.entity';
import { Station } from '../stations/entities/station.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { CreateCashbackEntryDto } from './dto/create-cashback-entry.dto';
import { CashbackListQueryDto } from './dto/cashback-list-query.dto';
import { CashbackEntry } from './entities/cashback-entry.entity';
type UserSummary = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: User['role'];
    status: User['status'];
};
type StationSummary = {
    id: string;
    name: string;
    stationCode: string;
    status: Station['status'];
};
type StationBrandSummary = {
    id: string;
    name: string;
    code: string;
    cashbackRatePerLiter: string;
    isActive: boolean;
};
type AggregateByBrand = {
    stationBrandId: string;
    stationBrandName: string;
    stationBrandCode: string;
    totalCashbackAmount: string;
    totalLiters: string;
    entryCount: number;
};
export type CashbackEntryResponse = {
    id: string;
    source: CashbackSource;
    liters: string;
    rate: string;
    amount: string;
    transactionId: string;
    driver: UserSummary;
    station: StationSummary;
    stationBrand: StationBrandSummary;
    createdAt: Date;
    updatedAt: Date;
};
export type DriverCashbackSummaryResponse = {
    driverId: string;
    totalCashbackAmount: string;
    totalLiters: string;
    entryCount: number;
    byBrand: AggregateByBrand[];
};
export type BrandCashbackSummaryResponse = {
    stationBrandId: string;
    stationBrandName: string;
    stationBrandCode: string;
    totalCashbackAmount: string;
    totalLiters: string;
    entryCount: number;
};
export type StationCashbackSummaryResponse = {
    stationId: string;
    stationName: string;
    stationCode: string;
    totalCashbackAmount: string;
    totalLiters: string;
    entryCount: number;
};
export declare class CashbackService {
    private readonly cashbackEntriesRepository;
    private readonly transactionsRepository;
    private readonly stationBrandsRepository;
    private readonly stationsRepository;
    private readonly usersRepository;
    constructor(cashbackEntriesRepository: Repository<CashbackEntry>, transactionsRepository: Repository<Transaction>, stationBrandsRepository: Repository<StationBrand>, stationsRepository: Repository<Station>, usersRepository: Repository<User>);
    createFromTransaction(dto: CreateCashbackEntryDto): Promise<CashbackEntryResponse>;
    findAll(query: CashbackListQueryDto): Promise<PaginatedResponse<CashbackEntryResponse>>;
    findById(id: string): Promise<CashbackEntryResponse>;
    getDriverSummary(driverId: string): Promise<DriverCashbackSummaryResponse>;
    getBrandSummary(stationBrandId: string): Promise<BrandCashbackSummaryResponse>;
    getStationSummary(stationId: string): Promise<StationCashbackSummaryResponse>;
    private normalizeDecimal;
    private normalizeCount;
    private toEntryResponse;
}
export {};
