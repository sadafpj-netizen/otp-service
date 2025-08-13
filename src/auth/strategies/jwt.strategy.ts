// import { Injectable, UnauthorizedException } from '@nestjs/common';
// import { PassportStrategy } from '@nestjs/passport';
// import { ExtractJwt, Strategy } from 'passport-jwt';
// import { ConfigService } from '@nestjs/config';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';
// import { User } from '../../users/entities/user.entity';

// @Injectable()
// export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
//   constructor(
//     @InjectRepository(User)
//     private userRepository: Repository<User>,
//     private configService: ConfigService,
//   ) {
//     const secret = configService.get<string>('JWT_ACCESS_SECRET') || 
//                    configService.get<string>('JWT_SECRET');
    
//     if (!secret) {
//       throw new Error('No JWT secret found. Please set JWT_ACCESS_SECRET or JWT_SECRET environment variable.');
//     }

//     super({
//       jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
//       ignoreExpiration: false,
//       secretOrKey: secret,
//     });
//   }

//   async validate(payload: { sub: string; phoneNumber: string }) {
//     const user = await this.userRepository.findOne({ 
//       where: { id: parseInt(payload.sub) } 
//     });

//     if (!user) {
//       throw new UnauthorizedException('User not found');
//     }
    
//     return { 
//       ...user,
//       userId: user.id,
//     };
//   }
// }
