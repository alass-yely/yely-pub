import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CashierTransactionsQueryDto } from './dto/cashier-transactions-query.dto';
import { CashiersService } from './cashiers.service';
export declare class CashiersController {
    private readonly cashiersService;
    constructor(cashiersService: CashiersService);
    findMyTransactions(currentUser: CurrentUserInterface, query: CashierTransactionsQueryDto): Promise<PaginatedResponse<unknown>>;
}
