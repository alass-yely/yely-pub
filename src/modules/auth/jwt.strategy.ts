import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthConfig } from '../../config/auth.config';
import type { CurrentUser } from '../../common/interfaces/current-user.interface';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly configService: ConfigService) {
    const authConfig = JwtStrategy.getAuthConfig(configService);

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: authConfig.accessSecret,
    });
  }

  validate(payload: JwtPayload): CurrentUser {
    return {
      id: payload.sub,
      phone: payload.phone,
      role: payload.role,
      status: payload.status,
    };
  }

  private static getAuthConfig(configService: ConfigService): AuthConfig {
    const authConfig = configService.get<AuthConfig>('auth');

    if (!authConfig) {
      throw new Error('Auth configuration is missing');
    }

    return authConfig;
  }
}
