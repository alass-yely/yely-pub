import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NetworkLinkType } from '../../../common/enums/network-link-type.enum';
import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateNetworkLinkDto {
  @ApiProperty({ enum: NetworkLinkType })
  @IsEnum(NetworkLinkType)
  type: NetworkLinkType;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  targetDriverId: string;

  @ApiProperty({ example: 'REF-CODE-001', maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  codeUsed: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  sourceUserId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  sourceOrganizationId?: string;
}
