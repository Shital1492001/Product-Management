import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriesService } from './categories.service';
import { CategoriesController } from './categories.controller';
import { Category } from './entities/category.entity';
import { Role } from '../roles/entities/role.entity';
import { Permission } from '../permissions/entities/permission.entity';
import { LoggerModule } from '../common/logger/logger.module';

/**
 * Categories Module
 * CLI command: nest g module categories
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([Category, Role, Permission]),
    LoggerModule,  // LoggerService inject karne ke liye
  ],
  controllers: [CategoriesController],
  providers: [CategoriesService],
  exports: [CategoriesService], // Export for use in ProductsModule
})
export class CategoriesModule {}
