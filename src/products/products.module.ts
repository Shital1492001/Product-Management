import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { Product } from './entities/product.entity';
import { Role } from '../roles/entities/role.entity';
import { Permission } from '../permissions/entities/permission.entity';
import { LoggerModule } from '../common/logger/logger.module';

/**
 * Products Module
 * CLI command: nest g module products
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([Product, Role, Permission]),
    LoggerModule,  // LoggerService inject karne ke liye
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
