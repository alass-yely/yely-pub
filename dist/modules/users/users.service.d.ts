import { Repository } from 'typeorm';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { User } from './entities/user.entity';
import { ActivateUserDto } from './dto/activate-user.dto';
import { SuspendUserDto } from './dto/suspend-user.dto';
export type UserProfileResponse = {
    id: string;
    phone: string;
    firstName: string;
    lastName: string;
    role: User['role'];
    status: User['status'];
    isPhoneVerified: boolean;
    lastLoginAt: Date | null;
    activatedAt: Date | null;
    suspendedAt: Date | null;
};
export declare class UsersService {
    private readonly usersRepository;
    private readonly auditLogsService;
    constructor(usersRepository: Repository<User>, auditLogsService: AuditLogsService);
    findById(id: string): Promise<User | null>;
    findByPhone(phone: string): Promise<User | null>;
    findByReferralCode(referralCode: string): Promise<User | null>;
    create(userData: Partial<User>): Promise<User>;
    getCurrentProfile(userId: string): Promise<UserProfileResponse>;
    activateUser(userId: string, dto?: ActivateUserDto, actorUserId?: string | null): Promise<UserProfileResponse>;
    suspendUser(userId: string, _dto?: SuspendUserDto, actorUserId?: string | null): Promise<UserProfileResponse>;
    updateLastLoginAt(userId: string): Promise<void>;
    toUserProfileResponse(user: User): UserProfileResponse;
    private logAudit;
}
