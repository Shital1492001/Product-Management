import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeederService } from './seeds/seeder.service';
import { User } from '../users/entities/user.entity';
import { Role } from '../roles/entities/role.entity';
import { Permission } from '../permissions/entities/permission.entity';

/**
 * Database Module
 * SeederService ko register karta hai — app start par auto-run hota hai.
 */
@Module({
  imports: [TypeOrmModule.forFeature([User, Role, Permission])],
  providers: [SeederService],
})
export class DatabaseModule {}
