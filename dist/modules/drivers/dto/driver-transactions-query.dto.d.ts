import { PaginationQueryDto } from '../../../common/dtos/pagination-query.dto';
import { TransactionStatus } from '../../../common/enums/transaction-status.enum';
export declare class DriverTransactionsQueryDto extends PaginationQueryDto {
    status?: TransactionStatus;
    dateFrom?: string;
    dateTo?: string;
}
