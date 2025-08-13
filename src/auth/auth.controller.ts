import {
  Controller,
  Post,
  Body,
  Get,
  Request,
  Response,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
  UseGuards
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
} from '@nestjs/swagger';
import type { Response as ExpressResponse } from 'express';
import { AuthService } from './auth.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { Public } from '../common/decorators/public.decorator';
import { AccessTokenGuard } from './guards/access-token.guard';
import { User } from '../users/entities/user.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  @Public()
  @Post('send-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send OTP to phone number' })
  async sendOtp(@Body() sendOtpDto: SendOtpDto) {
    return this.authService.sendOtp(sendOtpDto);
  }

  @Public()
  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify OTP and get access token' })
  async verifyOtp(
    @Body() verifyOtpDto: VerifyOtpDto,
    @Response() response: ExpressResponse
  ): Promise<void> {
    return this.authService.verifyOtp(verifyOtpDto, response);
  }

  @UseGuards(AccessTokenGuard)
  @Get('profile')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  async getProfile(@Request() req) {
    console.log('🔍 Profile request - req.user:', req.user);

    if (!req.user?.sub) {
      throw new UnauthorizedException('User not authenticated');
    }

    const user = await this.userRepository.findOne({
      where: { id: req.user.sub }
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      message: 'Profile retrieved successfully',
      user: {
        id: user.id,
        phoneNumber: user.phoneNumber,
        registeredAt: user.registeredAt
      }
    };
  }

  @UseGuards(AccessTokenGuard)
  @Post('refresh')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Refresh access token' })
  async refreshToken(
    @Request() req,
    @Response() response: ExpressResponse
  ): Promise<void> {
    console.log(' Refresh request - req.user:', req.user);

    if (!req.user?.sub) {
      throw new UnauthorizedException('User not authenticated');
    }

    const user = await this.userRepository.findOne({
      where: { id: req.user.sub }
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const newAccessToken = this.authService.generateToken({
      sub: user.id,
      phoneNumber: user.phoneNumber
    });

    response.cookie('access_token', newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000,
      path: '/',
    });

    response.json({
      message: 'Token refreshed successfully',
      access_token: newAccessToken,
    });
  }

  @UseGuards(AccessTokenGuard)
  @Post('logout')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout and clear access token' })
  async logout(@Response() response: ExpressResponse): Promise<void> {
    response.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    response.json({
      message: 'Logout successful'
    });
  }
}
