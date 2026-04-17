import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateNotificationDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  userId: string;

  @ApiProperty({ example: 'TRANSACTION_CONFIRMED' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  type: string;

  @ApiProperty({ example: 'Transaction confirmée' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  title: string;

  @ApiProperty({ example: 'Votre transaction TRX-123 est confirmée.' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: true,
    example: { transactionId: 'uuid', reference: 'TRX-123' },
  })
  @IsOptional()
  @IsObject()
  data?: Record<string, unknown>;
}
