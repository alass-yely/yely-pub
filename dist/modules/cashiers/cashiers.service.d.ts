import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { Pump } from '../stations/entities/pump.entity';
import { StationWorkSessionStatus } from '../../common/enums/station-work-session-status.enum';
import { TransactionStatus } from '../../common/enums/transaction-status.enum';
import { Station } from '../stations/entities/station.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { Repository } from 'typeorm';
import { CashierTransactionsQueryDto } from './dto/cashier-transactions-query.dto';
type CashierTransactionResponse = {
    id: string;
    reference: string;
    liters: string;
    amount: string;
    fuelType: Transaction['fuelType'];
    pumpPhotoUrl: string;
    cashbackAmount: string;
    status: TransactionStatus;
    confirmedAt: Date | null;
    createdAt: Date;
    driver: {
        id: string;
        firstName: string;
        lastName: string;
        phone: string;
    };
    station: {
        id: string;
        name: string;
        stationCode: string;
        status: Station['status'];
    };
    pump: {
        id: string;
        label: string;
        pumpCode: string;
        fuelType: Pump['fuelType'];
    } | null;
    workSession: {
        id: string;
        status: StationWorkSessionStatus;
        openedAt: Date;
    } | null;
};
export declare class CashiersService {
    private readonly transactionsRepository;
    constructor(transactionsRepository: Repository<Transaction>);
    findMyTransactions(cashierId: string, query: CashierTransactionsQueryDto): Promise<PaginatedResponse<CashierTransactionResponse>>;
    private startOfDay;
    private endOfDay;
    private toResponse;
}
export {};
