import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CreateFraudAlertDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  transactionId: string;
}
