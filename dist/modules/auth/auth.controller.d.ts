import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { LoginDto } from './dto/login.dto';
import { RegisterDriverDto } from './dto/register-driver.dto';
import { RegisterOrganizationOwnerDto } from './dto/register-organization-owner.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { StationCashierLoginDto } from './dto/station-cashier-login.dto';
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
    stationCashierLogin(dto: StationCashierLoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
    } & {
        user: Pick<{
            id: string;
            phone: string;
            firstName: string;
            lastName: string;
            role: import("../users/entities/user.entity").User["role"];
            status: import("../users/entities/user.entity").User["status"];
            qrCodeToken?: string | null;
            referralCode?: string | null;
        }, "id" | "firstName" | "lastName" | "phone" | "role" | "status">;
        station: {
            id: string;
            name: string;
            stationCode: string;
        };
        mustSelectPump: true;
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
    registerOrganizationOwner(registerDto: RegisterOrganizationOwnerDto): Promise<{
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
        organization: {
            id: string;
            name: string;
            rccm: string;
            affiliationCode: string;
            status: import("../organizations/entities/organization.entity").Organization["status"];
        };
    }>;
    refresh(refreshTokenDto: RefreshTokenDto): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    me(user: CurrentUserInterface): CurrentUserInterface;
}
