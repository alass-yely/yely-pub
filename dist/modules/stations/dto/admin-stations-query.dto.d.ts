import { PaginationQueryDto } from '../../../common/dtos/pagination-query.dto';
import { AccountStatus } from '../../../common/enums/account-status.enum';
export declare class AdminStationsQueryDto extends PaginationQueryDto {
    status?: AccountStatus;
    brandId?: string;
    ownerId?: string;
    search?: string;
}
