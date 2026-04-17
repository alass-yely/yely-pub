import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionListQueryDto } from './dto/transaction-list-query.dto';
import { TransactionResponse, TransactionsService } from './transactions.service';
export declare class TransactionsController {
    private readonly transactionsService;
    constructor(transactionsService: TransactionsService);
    create(dto: CreateTransactionDto, user: CurrentUserInterface): Promise<TransactionResponse>;
    findAll(query: TransactionListQueryDto): Promise<PaginatedResponse<TransactionResponse>>;
    findById(id: string): Promise<TransactionResponse>;
}
