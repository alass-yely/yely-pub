import { AccountStatus } from '../enums/account-status.enum';
import { UserRole } from '../enums/user-role.enum';
export interface JwtPayload {
    sub: string;
    phone: string;
    role: UserRole;
    status: AccountStatus;
}
