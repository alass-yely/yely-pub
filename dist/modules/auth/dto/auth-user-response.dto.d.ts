import { AccountStatus } from '../../../common/enums/account-status.enum';
import { UserRole } from '../../../common/enums/user-role.enum';
export declare class AuthUserResponseDto {
    id: string;
    phone: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    status: AccountStatus;
    qrCodeToken?: string | null;
    referralCode?: string | null;
}
