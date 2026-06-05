import { AppBaseEntity } from '../../../common/base/base.entity';
import { AccountStatus } from '../../../common/enums/account-status.enum';
import { UserRole } from '../../../common/enums/user-role.enum';
export declare class User extends AppBaseEntity {
    phone: string;
    email: string | null;
    pinHash: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    status: AccountStatus;
    isPhoneVerified: boolean;
    qrCodeToken: string | null;
    referralCode: string | null;
    lastLoginAt: Date | null;
    activatedById: string | null;
    activatedAt: Date | null;
    suspendedAt: Date | null;
    isTestAccount: boolean;
    activatedBy: User | null;
}
