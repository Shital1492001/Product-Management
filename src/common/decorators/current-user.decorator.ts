import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * CurrentUser Decorator
 * CLI command to generate: nest g decorator common/decorators/current-user
 *
 * A custom parameter decorator that extracts the current authenticated user
 * from the request object (set by JwtAuthGuard → JwtStrategy).
 *
 * Usage:
 *   @Get('profile')
 *   @UseGuards(JwtAuthGuard)
 *   getProfile(@CurrentUser() user: User) {
 *     return user;
 *   }
 *
 *   // Get only one field:
 *   getProfile(@CurrentUser('email') email: string) { ... }
 */
export const CurrentUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    // If a field name is passed (e.g., @CurrentUser('email')), return just that field
    return data ? user?.[data] : user;
  },
);
