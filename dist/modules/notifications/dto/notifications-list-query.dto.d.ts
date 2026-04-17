import { PaginationQueryDto } from '../../../common/dtos/pagination-query.dto';
export declare class NotificationsListQueryDto extends PaginationQueryDto {
    userId?: string;
    type?: string;
    isRead?: boolean;
}
