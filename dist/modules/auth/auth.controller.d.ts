import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { LoginDto } from './dto/login.dto';
import { RegisterDriverDto } from './dto/register-driver.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { AuthService } from './auth.service';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(loginDto: LoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
    } & {
        user: {
            id: string;
            phone: string;
            firstName: string;
            lastName: string;
            role: import("../users/entities/user.entity").User["role"];
            status: import("../users/entities/user.entity").User["status"];
            qrCodeToken?: string | null;
            referralCode?: string | null;
        };
    }>;
    registerDriver(registerDto: RegisterDriverDto): Promise<{
        accessToken: string;
        refreshToken: string;
    } & {
        user: {
            id: string;
            phone: string;
            firstName: string;
            lastName: string;
            role: import("../users/entities/user.entity").User["role"];
            status: import("../users/entities/user.entity").User["status"];
            qrCodeToken?: string | null;
            referralCode?: string | null;
        };
    }>;
    refresh(refreshTokenDto: RefreshTokenDto): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    me(user: CurrentUserInterface): CurrentUserInterface;
}
