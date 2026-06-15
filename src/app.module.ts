import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

// Feature Modules (generated via: nest g module <name>)
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CategoriesModule } from './categories/categories.module';
import { ProductsModule } from './products/products.module';
import { DatabaseModule } from './database/database.module';
import { LoggerModule } from './common/logger/logger.module';

@Module({
  imports: [
    // ─── Config Module ────────────────────────────────────────────────
    // Loads .env file and makes ConfigService available globally
    ConfigModule.forRoot({
      isGlobal: true,  // No need to import in every module
      envFilePath: '.env',
    }),

    // ─── TypeORM + MySQL ─────────────────────────────────────────────
    // Connects to MySQL using values from .env via ConfigService
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 3306),
        username: config.get<string>('DB_USERNAME', 'root'),
        password: config.get<string>('DB_PASSWORD', ''),
        database: config.get<string>('DB_DATABASE', 'product_db'),
        // entities: [User, Category, Product],
         // 1. Tells NestJS to auto-detect entities registered throughout the app
      autoLoadEntities: true,
        synchronize: true,  //  Auto-creates table
        // logging: config.get('NODE_ENV') === 'development',
      }),
    }),

    // ─── Feature Modules ─────────────────────────────────────────────
    AuthModule,
    UsersModule,
    CategoriesModule,
    ProductsModule,

    // ─── Database Seeder ──────────────────────────────────────────────
    // App start hone par pehla ADMIN user create karta hai
    DatabaseModule,
    LoggerModule,
  ],
})
export class AppModule {}
