import { PaginationQueryDto } from '../../../common/dtos/pagination-query.dto';
export declare class CashbackListQueryDto extends PaginationQueryDto {
    driverId?: string;
    stationId?: string;
    stationBrandId?: string;
    transactionId?: string;
}
