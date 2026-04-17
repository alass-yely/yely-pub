import { ApiProperty } from '@nestjs/swagger';
import { AccountStatus } from '../../../common/enums/account-status.enum';
import { NetworkLinkStatus } from '../../../common/enums/network-link-status.enum';
import { NetworkLinkType } from '../../../common/enums/network-link-type.enum';

export class DriverAffiliationOrganizationDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  affiliationCode: string;

  @ApiProperty({ enum: AccountStatus })
  status: AccountStatus;
}

export class DriverAffiliationMembershipDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  organizationId: string;

  @ApiProperty({ format: 'uuid' })
  driverId: string;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty({ nullable: true })
  approvedAt: Date | null;
}

export class DriverAffiliationNetworkLinkDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ enum: NetworkLinkType })
  type: NetworkLinkType;

  @ApiProperty({ enum: NetworkLinkStatus })
  status: NetworkLinkStatus;

  @ApiProperty()
  codeUsed: string;
}

export class DriverAffiliationResponseDto {
  @ApiProperty({ type: DriverAffiliationOrganizationDto })
  organization: DriverAffiliationOrganizationDto;

  @ApiProperty({ type: DriverAffiliationMembershipDto, nullable: true })
  membership: DriverAffiliationMembershipDto | null;

  @ApiProperty({ type: DriverAffiliationNetworkLinkDto, nullable: true })
  networkLink: DriverAffiliationNetworkLinkDto | null;
}
