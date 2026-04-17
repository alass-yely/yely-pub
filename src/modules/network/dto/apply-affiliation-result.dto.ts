import { ApiProperty } from '@nestjs/swagger';
import { AccountStatus } from '../../../common/enums/account-status.enum';
import { UserRole } from '../../../common/enums/user-role.enum';
import {
  DriverAffiliationMembershipDto,
  DriverAffiliationNetworkLinkDto,
  DriverAffiliationOrganizationDto,
} from './driver-affiliation-response.dto';

export class ApplyAffiliationDriverDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty()
  phone: string;

  @ApiProperty({ enum: UserRole })
  role: UserRole;

  @ApiProperty({ enum: AccountStatus })
  status: AccountStatus;
}

export class ApplyAffiliationResultDto {
  @ApiProperty({ type: ApplyAffiliationDriverDto })
  driver: ApplyAffiliationDriverDto;

  @ApiProperty({ type: DriverAffiliationOrganizationDto })
  organization: DriverAffiliationOrganizationDto;

  @ApiProperty({ type: DriverAffiliationNetworkLinkDto })
  networkLink: DriverAffiliationNetworkLinkDto;

  @ApiProperty({ type: DriverAffiliationMembershipDto })
  membership: DriverAffiliationMembershipDto;

  @ApiProperty()
  alreadyActive: boolean;
}
