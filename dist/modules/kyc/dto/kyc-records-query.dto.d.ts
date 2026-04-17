import { PaginationQueryDto } from '../../../common/dtos/pagination-query.dto';
import { KycStatus } from '../../../common/enums/kyc-status.enum';
export declare class KycRecordsQueryDto extends PaginationQueryDto {
    entityType?: 'STATION' | 'ORGANIZATION';
    entityId?: string;
    status?: KycStatus;
}
