import { PaginationQueryDto } from '../../../common/dtos/pagination-query.dto';
export declare class FraudAlertsQueryDto extends PaginationQueryDto {
    isResolved?: boolean;
    ruleCode?: string;
    transactionId?: string;
}
