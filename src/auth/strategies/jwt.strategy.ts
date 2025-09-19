import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

// định nghĩa cấu trúc payload của JWT
export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'your-secret-key',
    });
  }

  async validate(payload: JwtPayload) {
    console.log('=== JWT STRATEGY DEBUG ===');
    console.log('payload:', payload);
    console.log('payload.sub:', payload.sub);
    console.log('parseInt(payload.sub):', parseInt(payload.sub));
    
    const result = {
      sub: parseInt(payload.sub), // Convert string to number
      email: payload.email,
      role: payload.role,
    };
    
    console.log('returning:', result);
    return result;
  }
}
