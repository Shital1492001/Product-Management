import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity';
import { Role } from '../roles/entities/role.entity';
import { Permission } from '../permissions/entities/permission.entity';
import { LoggerModule } from '../common/logger/logger.module';

/**
 * Users Module
 * CLI command: nest g module users
 *
 * Feature module that encapsulates everything related to users.
 * Exports UsersService so other modules (e.g., AuthModule) can use it.
 */
@Module({
  imports: [
    // Register the User entity with TypeORM for this module
    TypeOrmModule.forFeature([User, Role, Permission]),
    LoggerModule,  // LoggerService inject karne ke liye
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService], // Export so AuthModule can inject UsersService
})
export class UsersModule {}
