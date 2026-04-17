import { ApiProperty } from '@nestjs/swagger';
import { NetworkLinkStatus } from '../../../common/enums/network-link-status.enum';
import { IsEnum } from 'class-validator';

export class UpdateNetworkLinkStatusDto {
  @ApiProperty({ enum: NetworkLinkStatus })
  @IsEnum(NetworkLinkStatus)
  status: NetworkLinkStatus;
}
