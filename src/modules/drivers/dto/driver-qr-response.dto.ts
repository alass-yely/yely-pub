import { ApiProperty } from '@nestjs/swagger';

export class DriverQrResponseDto {
  @ApiProperty({ format: 'uuid' })
  driverId: string;

  @ApiProperty({ nullable: true })
  qrCodeToken: string | null;
}
