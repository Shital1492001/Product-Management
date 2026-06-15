import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JWT Authentication Guard
 * CLI command to generate: nest g guard common/guards/jwt-auth
 *
 * Extends NestJS's built-in AuthGuard('jwt') which uses passport-jwt strategy.
 * Apply to any route/controller that requires the user to be logged in.
 *
 * Usage:
 *   @UseGuards(JwtAuthGuard)
 *   @Get('profile')
 *   getProfile() { ... }
 *
 * Flow:
 *   Request → JwtAuthGuard → JwtStrategy.validate() → req.user is set → Controller
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    // Add custom logic here if needed (e.g., token blacklist check)
    return super.canActivate(context);
  }
}
