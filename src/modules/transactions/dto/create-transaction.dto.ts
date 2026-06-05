import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FuelType } from '../../../common/enums/fuel-type.enum';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateTransactionDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  driverId?: string;

  @ApiPropertyOptional({ example: 'DRVQR-1712600000000-AB12CD34' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  driverQrCodeToken?: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description:
      'Required for non-CASHIER operators. Ignored for CASHIER and derived from open work session.',
  })
  @IsOptional()
  @IsUUID()
  stationId?: string;

  @ApiProperty({ example: 40.5 })
  @IsNumber()
  @Min(0.000001)
  liters: number;

  @ApiProperty({ example: 32000 })
  @IsNumber()
  @Min(0.000001)
  amount: number;

  @ApiProperty({ enum: FuelType })
  @IsEnum(FuelType)
  fuelType: FuelType;

  @ApiProperty({ example: '/uploads/1710000000-abc.jpg' })
  @IsString()
  @IsNotEmpty()
  pumpPhotoUrl: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  organizationId?: string;
}
