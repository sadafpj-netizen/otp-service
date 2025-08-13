import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Response } from 'express';
import { User } from '../users/entities/user.entity';
import { RedisService } from '../redis/redis.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';


@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    private redisService: RedisService,
  ) {}

  async sendOtp(sendOtpDto: SendOtpDto): Promise<{ message: string }> {
    const { phoneNumber } = sendOtpDto;

    await this.checkRateLimit(phoneNumber);

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const otpKey = `otp:${phoneNumber}`;
    await this.redisService.set(otpKey, otp, 120); 

    console.log(`OTP for ${phoneNumber}: ${otp}`);

    await this.updateRateLimit(phoneNumber);

    return { message: 'OTP sent successfully' };
  }

  generateToken(payload: { sub: string | number; phoneNumber: string }): string {
    return this.jwtService.sign(payload);
  }

  async verifyOtp(verifyOtpDto: VerifyOtpDto, response: Response): Promise<void> {
    const { phoneNumber, otp } = verifyOtpDto;

    const otpKey = `otp:${phoneNumber}`;
    const storedOtp = await this.redisService.get(otpKey);

    if (!storedOtp || storedOtp !== otp) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    await this.redisService.del(otpKey);

    let user = await this.userRepository.findOne({ 
      where: { phoneNumber } 
    });

    if (!user) {
      user = this.userRepository.create({ phoneNumber });
      user = await this.userRepository.save(user);
      console.log(`New user registered: ${phoneNumber}`);
    } else {
      console.log(`Existing user logged in: ${phoneNumber}`);
    }

    const payload = { 
      sub: user.id,
      phoneNumber: user.phoneNumber,
    };
    
    const access_token = this.generateToken(payload);

    
    response.cookie('access_token', access_token, {
      httpOnly: true, 
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000, 
      path: '/',
    });
    response.json({
      message: 'Login successful',
      access_token,
      user: {
        id: user.id,
        phoneNumber: user.phoneNumber,
        registeredAt: user.registeredAt,
      },
    });
  }

  private async checkRateLimit(phoneNumber: string): Promise<void> {
    const rateLimitKey = `rate_limit:${phoneNumber}`;
    const attempts = await this.redisService.get(rateLimitKey);
    
    if (attempts && parseInt(attempts) >= 3) {
      const ttl = await this.redisService.ttl(rateLimitKey);
      throw new BadRequestException(
        `Too many OTP requests. Please try again in ${Math.ceil(ttl / 60)} minutes.`
      );
    }
  }

  private async updateRateLimit(phoneNumber: string): Promise<void> {
    const rateLimitKey = `rate_limit:${phoneNumber}`;
    const attempts = await this.redisService.incr(rateLimitKey);
    
    if (attempts === 1) {
      await this.redisService.expire(rateLimitKey, 120);
    }
  }
}
