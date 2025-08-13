
import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches } from 'class-validator';

export class SendOtpDto {
  @ApiProperty({ example: '09123456789' })
  @IsString()
  @Matches(/^09\d{9}$/, {
    message: 'Phone number must be a valid Iranian mobile number (09xxxxxxxxx)',
  })
  phoneNumber: string;
}