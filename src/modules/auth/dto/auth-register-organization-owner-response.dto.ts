import { ApiProperty } from '@nestjs/swagger';
import { AccountStatus } from '../../../common/enums/account-status.enum';
import { AuthTokensResponseDto } from './auth-tokens-response.dto';
import { AuthUserResponseDto } from './auth-user-response.dto';

class AuthOrganizationResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  rccm: string;

  @ApiProperty()
  affiliationCode: string;

  @ApiProperty({ enum: AccountStatus })
  status: AccountStatus;
}

export class AuthRegisterOrganizationOwnerResponseDto extends AuthTokensResponseDto {
  @ApiProperty({ type: AuthUserResponseDto })
  user: AuthUserResponseDto;

  @ApiProperty({ type: AuthOrganizationResponseDto })
  organization: AuthOrganizationResponseDto;
}
