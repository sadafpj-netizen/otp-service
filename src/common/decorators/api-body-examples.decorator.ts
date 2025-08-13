
import { applyDecorators } from '@nestjs/common';
import { ApiBody } from '@nestjs/swagger';
import { SendOtpDto } from '../../auth/dto/send-otp.dto';
import { VerifyOtpDto } from '../../auth/dto/verify-otp.dto';

export const SendOtpBody = () => applyDecorators(
  ApiBody({
    type: SendOtpDto,
    examples: {
      example1: {
        summary: 'Iranian phone number',
        value: {
          phoneNumber: '09123456789'
        }
      }
    }
  })
);

export const VerifyOtpBody = () => applyDecorators(
  ApiBody({
    type: VerifyOtpDto,
    examples: {
      example1: {
        summary: 'Verify OTP',
        value: {
          phoneNumber: '09123456789',
          otp: '123456'
        }
      }
    }
  })
);
