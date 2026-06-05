import { AccountStatus } from '../../../common/enums/account-status.enum';
import { AuthTokensResponseDto } from './auth-tokens-response.dto';
import { AuthUserResponseDto } from './auth-user-response.dto';
declare class AuthOrganizationResponseDto {
    id: string;
    name: string;
    rccm: string;
    affiliationCode: string;
    status: AccountStatus;
}
export declare class AuthRegisterOrganizationOwnerResponseDto extends AuthTokensResponseDto {
    user: AuthUserResponseDto;
    organization: AuthOrganizationResponseDto;
}
export {};
