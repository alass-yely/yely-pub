import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateStationCashierAssignmentStatusDto {
  @ApiProperty({ example: false })
  @IsBoolean()
  isActive: boolean;
}
