import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private reflector: Reflector,
    private configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(request);
    
    if (!token) {
      throw new UnauthorizedException('No token provided');
    }

    try {
      const secret = this.configService.get<string>('JWT_ACCESS_SECRET') || 
                   this.configService.get<string>('JWT_SECRET');
      
      if (!secret) {
        throw new Error('JWT secret not configured');
      }

      const payload = await this.jwtService.verifyAsync(token, { secret });
      console.log('Token verified successfully for user:', payload.sub);
      
      request['user'] = payload;
      return true;
    } catch (error) {
      console.log('JWT Verification Error:', error.message);
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }

  private extractToken(request: Request): string | undefined {
    const authHeader = request.headers.authorization;
    console.log('Authorization Header:', authHeader);
    console.log(' Cookies available:', Object.keys(request.cookies || {}));

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      console.log('Bearer token found in Authorization header');
      return token;
    }

    if (request.cookies?.access_token) {
      console.log('Access token found in cookie');
      return request.cookies.access_token;
    }

    console.log('No valid token found in headers or cookies');
    return undefined;
  }
}
