import { DataSource, Repository } from 'typeorm';
import { UserRole } from '../../common/enums/user-role.enum';
import { TransactionStatus } from '../../common/enums/transaction-status.enum';
import type { CurrentUser } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { Organization } from '../organizations/entities/organization.entity';
import { Pump } from '../stations/entities/pump.entity';
import { StationWorkSessionStatus } from '../../common/enums/station-work-session-status.enum';
import { StationWorkSessionsService } from '../stations/station-work-sessions.service';
import { Station } from '../stations/entities/station.entity';
import { Transaction } from './entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionListQueryDto } from './dto/transaction-list-query.dto';
type UserSummary = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: UserRole;
    status: User['status'];
};
type OrganizationSummary = {
    id: string;
    name: string;
    affiliationCode: string;
    status: Organization['status'];
};
export type TransactionResponse = {
    id: string;
    reference: string;
    liters: string;
    amount: string;
    fuelType: Transaction['fuelType'];
    pumpPhotoUrl: string;
    cashbackRatePerLiter: string;
    cashbackAmount: string;
    status: TransactionStatus;
    confirmedAt: Date | null;
    driver: UserSummary;
    cashier: UserSummary;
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
    station: {
        id: string;
        name: string;
        stationCode: string;
        status: Station['status'];
        brand: {
            id: string;
            name: string;
            code: string;
            cashbackRatePerLiter: string;
            isActive: boolean;
        };
    };
    organization: OrganizationSummary | null;
    createdAt: Date;
    updatedAt: Date;
};
export declare class TransactionsService {
    private readonly transactionsRepository;
    private readonly usersRepository;
    private readonly stationsRepository;
    private readonly pumpsRepository;
    private readonly organizationsRepository;
    private readonly auditLogsService;
    private readonly stationWorkSessionsService;
    private readonly dataSource;
    constructor(transactionsRepository: Repository<Transaction>, usersRepository: Repository<User>, stationsRepository: Repository<Station>, pumpsRepository: Repository<Pump>, organizationsRepository: Repository<Organization>, auditLogsService: AuditLogsService, stationWorkSessionsService: StationWorkSessionsService, dataSource: DataSource);
    create(dto: CreateTransactionDto, currentUser: CurrentUser): Promise<TransactionResponse>;
    private resolveDriver;
    findAll(query: TransactionListQueryDto): Promise<PaginatedResponse<TransactionResponse>>;
    private startOfDay;
    private endOfDay;
    findById(id: string): Promise<TransactionResponse>;
    private generateUniqueReference;
    private toFixedString;
    private decimalToScaledInt;
    private scaledIntToDecimal;
    private divideAndRoundHalfUp;
    private multiplyDecimalStrings;
    private toResponse;
    private logAudit;
    private isUniqueViolation;
    private extractConstraintName;
}
export {};
