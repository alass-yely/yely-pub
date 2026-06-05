import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class StartStationWorkSessionDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  stationId: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  pumpId: string;
}
