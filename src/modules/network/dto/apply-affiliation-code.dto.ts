import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ApplyAffiliationCodeDto {
  @ApiProperty({ example: 'ORG-ABC-123' })
  @IsString()
  @IsNotEmpty()
  affiliationCode: string;
}
