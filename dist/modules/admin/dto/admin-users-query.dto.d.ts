import { PaginationQueryDto } from '../../../common/dtos/pagination-query.dto';
import { AccountStatus } from '../../../common/enums/account-status.enum';
import { UserRole } from '../../../common/enums/user-role.enum';
export declare class AdminUsersQueryDto extends PaginationQueryDto {
    role?: UserRole;
    status?: AccountStatus;
    search?: string;
    organizationId?: string;
    organizationName?: string;
}
