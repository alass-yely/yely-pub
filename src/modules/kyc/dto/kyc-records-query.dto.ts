import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsIn, IsOptional, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dtos/pagination-query.dto';
import { KycStatus } from '../../../common/enums/kyc-status.enum';

export class KycRecordsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: ['STATION', 'ORGANIZATION'] })
  @IsOptional()
  @IsIn(['STATION', 'ORGANIZATION'])
  entityType?: 'STATION' | 'ORGANIZATION';

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  entityId?: string;

  @ApiPropertyOptional({ enum: KycStatus })
  @IsOptional()
  @IsEnum(KycStatus)
  status?: KycStatus;
}
