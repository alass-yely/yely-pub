import { AuthTokensResponseDto } from './auth-tokens-response.dto';
import { AuthUserResponseDto } from './auth-user-response.dto';
export declare class AuthLoginResponseDto extends AuthTokensResponseDto {
    user: AuthUserResponseDto;
}
