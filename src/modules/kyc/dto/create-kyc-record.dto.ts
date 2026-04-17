import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateKycRecordDto {
  @ApiProperty({ enum: ['STATION', 'ORGANIZATION'] })
  @IsIn(['STATION', 'ORGANIZATION'])
  entityType: 'STATION' | 'ORGANIZATION';

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  entityId: string;

  @ApiProperty({ example: 'RCCM' })
  @IsString()
  @IsNotEmpty()
  documentType: string;

  @ApiProperty({ example: '/uploads/kyc/station-rccm.pdf' })
  @IsString()
  @IsNotEmpty()
  documentUrl: string;
}
