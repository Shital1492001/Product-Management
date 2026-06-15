import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';

/**
 * JWT Strategy
 * CLI command: nest g class auth/strategies/jwt.strategy --no-spec
 *
 * This is the Passport JWT strategy. It:
 * 1. Extracts the Bearer token from the Authorization header
 * 2. Verifies it using the JWT_SECRET
 * 3. Calls validate() with the decoded payload
 * 4. Sets the returned value as req.user
 *
 * The JwtAuthGuard uses this strategy automatically.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      // Extract token from 'Authorization: Bearer <token>' header
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  /**
   * Called after the token is verified.
   * The payload contains what we put in when signing: { sub: user.id, email, roleId }
   * The returned object becomes req.user in the controller.
   */
  async validate(payload: { sub: number; email: string; roleId: number }) {
    const user = await this.usersService.findOne(payload.sub);
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }
    return user; // This becomes req.user
  }
}
