import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class CreateStationOwnerDto {
  @ApiProperty({ example: 'Kouadio' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Nguessan' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: '+2250700000000' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: '1234', description: 'PIN exactement 4 chiffres' })
  @IsString()
  @Matches(/^\d{4}$/, { message: 'pin must contain exactly 4 digits' })
  pin: string;
}
