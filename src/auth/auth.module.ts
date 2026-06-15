import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { UsersModule } from '../users/users.module';
import { LoggerModule } from 'src/common/logger/logger.module';

/**
 * Auth Module
 * CLI command: nest g module auth
 *
 * Imports:
 * - PassportModule: Enables passport authentication
 * - JwtModule: Provides JwtService for signing/verifying tokens
 * - UsersModule: Needed to look up users during login/strategy validation
 *
 * Providers:
 * - AuthService: Business logic for auth
 * - JwtStrategy: The passport strategy used by JwtAuthGuard
 */
@Module({
  imports: [
    UsersModule,     // Import so we can inject UsersService
    PassportModule,
LoggerModule,
    // Register JwtModule asynchronously to use ConfigService for secrets
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: config.get<string>('JWT_EXPIRES_IN', '7d'),
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
