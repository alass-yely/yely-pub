import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdatePumpStatusDto {
  @ApiProperty({ example: false })
  @IsBoolean()
  isActive: boolean;
}
