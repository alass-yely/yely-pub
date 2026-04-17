import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDriverDto } from './dto/register-driver.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { DataSource } from 'typeorm';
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
export declare class AuthService {
    private readonly auditLogsService;
    private readonly usersService;
    private readonly jwtService;
    private readonly configService;
    private readonly dataSource;
    constructor(auditLogsService: AuditLogsService, usersService: UsersService, jwtService: JwtService, configService: ConfigService, dataSource: DataSource);
    login(loginDto: LoginDto): Promise<LoginResponse>;
    registerDriver(registerDto: RegisterDriverDto): Promise<LoginResponse>;
    refreshToken(refreshTokenDto: RefreshTokenDto): Promise<AuthTokens>;
    validateUserCredentials(phone: string, pin: string): Promise<User>;
    generateTokens(user: User): Promise<AuthTokens>;
    private ensureAccountIsActive;
    private toAuthUserResponse;
    private normalizePhone;
    private generateQrCodeToken;
    private generateUniqueReferralCode;
    private getAuthConfig;
    private logAudit;
}
export {};
