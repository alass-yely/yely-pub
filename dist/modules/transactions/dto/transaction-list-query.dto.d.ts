import { PaginationQueryDto } from '../../../common/dtos/pagination-query.dto';
import { TransactionStatus } from '../../../common/enums/transaction-status.enum';
export declare class TransactionListQueryDto extends PaginationQueryDto {
    status?: TransactionStatus;
    stationId?: string;
    driverId?: string;
    cashierId?: string;
    organizationId?: string;
    dateFrom?: string;
    dateTo?: string;
}
