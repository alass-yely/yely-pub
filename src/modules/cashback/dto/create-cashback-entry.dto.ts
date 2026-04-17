import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CreateCashbackEntryDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  transactionId: string;
}
