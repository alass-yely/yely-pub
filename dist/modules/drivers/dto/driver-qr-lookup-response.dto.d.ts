import { AccountStatus } from '../../../common/enums/account-status.enum';
import { UserRole } from '../../../common/enums/user-role.enum';
export declare class DriverQrLookupResponseDto {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: UserRole;
    status: AccountStatus;
    qrCodeToken: string | null;
}
