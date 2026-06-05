import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { Organization } from '../organizations/entities/organization.entity';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDriverDto } from './dto/register-driver.dto';
import { RegisterOrganizationOwnerDto } from './dto/register-organization-owner.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { StationCashierLoginDto } from './dto/station-cashier-login.dto';
import { DataSource, Repository } from 'typeorm';
type AuthUserResponse = {
    id: string;
    phone: string;
    firstName: string;
    lastName: string;
    role: User['role'];
    status: User['status'];
    qrCodeToken?: string | null;
    referralCode?: string | null;
};
type AuthTokens = {
    accessToken: string;
    refreshToken: string;
};
type LoginResponse = AuthTokens & {
    user: AuthUserResponse;
};
type StationCashierLoginResponse = AuthTokens & {
    user: Pick<AuthUserResponse, 'id' | 'firstName' | 'lastName' | 'phone' | 'role' | 'status'>;
    station: {
        id: string;
        name: string;
        stationCode: string;
    };
    mustSelectPump: true;
};
type AuthOrganizationResponse = {
    id: string;
    name: string;
    rccm: string;
    affiliationCode: string;
    status: Organization['status'];
};
type RegisterOrganizationOwnerResponse = AuthTokens & {
    user: AuthUserResponse;
    organization: AuthOrganizationResponse;
};
export declare class AuthService {
    private readonly organizationsRepository;
    private readonly auditLogsService;
    private readonly usersService;
    private readonly jwtService;
    private readonly configService;
    private readonly dataSource;
    constructor(organizationsRepository: Repository<Organization>, auditLogsService: AuditLogsService, usersService: UsersService, jwtService: JwtService, configService: ConfigService, dataSource: DataSource);
    login(loginDto: LoginDto): Promise<LoginResponse>;
    loginStationCashier(dto: StationCashierLoginDto): Promise<StationCashierLoginResponse>;
    registerDriver(registerDto: RegisterDriverDto): Promise<LoginResponse>;
    registerOrganizationOwner(registerDto: RegisterOrganizationOwnerDto): Promise<RegisterOrganizationOwnerResponse>;
    refreshToken(refreshTokenDto: RefreshTokenDto): Promise<AuthTokens>;
    validateUserCredentials(phone: string, pin: string): Promise<User>;
    generateTokens(user: User): Promise<AuthTokens>;
    private ensureAccountIsActive;
    private toAuthUserResponse;
    private toAuthOrganizationResponse;
    private normalizePhone;
    private generateQrCodeToken;
    private generateUniqueReferralCode;
    private generateUniqueOrganizationAffiliationCode;
    private generateCodeSuffix;
    private getAuthConfig;
    private logAudit;
}
export {};
