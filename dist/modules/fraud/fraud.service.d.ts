import { Repository } from 'typeorm';
import { TransactionStatus } from '../../common/enums/transaction-status.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { CreateFraudAlertDto } from './dto/create-fraud-alert.dto';
import { FraudAlertsQueryDto } from './dto/fraud-alerts-query.dto';
import { ResolveFraudAlertDto } from './dto/resolve-fraud-alert.dto';
import { FraudAlert } from './entities/fraud-alert.entity';
type UserSummary = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: User['role'];
    status: User['status'];
};
type TransactionSummary = {
    id: string;
    reference: string;
    liters: string;
    amount: string;
    fuelType: Transaction['fuelType'];
    cashbackAmount: string;
    status: TransactionStatus;
    confirmedAt: Date | null;
    station: {
        id: string;
        name: string;
        stationCode: string;
        status: Transaction['station']['status'];
    };
    cashier: UserSummary;
    driver: UserSummary;
};
export type FraudAlertResponse = {
    id: string;
    ruleCode: string;
    reason: string;
    isResolved: boolean;
    resolvedById: string | null;
    resolvedAt: Date | null;
    transaction: TransactionSummary;
    createdAt: Date;
    updatedAt: Date;
};
export declare class FraudService {
    private readonly fraudAlertsRepository;
    private readonly transactionsRepository;
    constructor(fraudAlertsRepository: Repository<FraudAlert>, transactionsRepository: Repository<Transaction>);
    createFromTransaction(dto: CreateFraudAlertDto): Promise<FraudAlertResponse[]>;
    findAll(query: FraudAlertsQueryDto): Promise<PaginatedResponse<FraudAlertResponse>>;
    findById(id: string): Promise<FraudAlertResponse>;
    resolveAlert(id: string, dto: ResolveFraudAlertDto): Promise<FraudAlertResponse>;
    private getTransactionOrThrow;
    private buildCandidates;
    private toNumber;
    private toResponse;
}
export {};
