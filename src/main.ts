import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggerService } from './common/logger/logger.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ─── Global Prefix ──────────────────────────────────────────────────
  app.setGlobalPrefix('api');

  // ─── CORS ───────────────────────────────────────────────────────────
  app.enableCors();

  // ─── Global Validation Pipe ─────────────────────────────────────────
  // Automatically validates incoming request DTOs using class-validator
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,            // Strip unknown properties
      forbidNonWhitelisted: true, // Throw error on unknown props
      transform: true,            // Auto-transform payload to DTO class instance
    }),
  );

  // ─── Global Exception Filter ────────────────────────────────────────
  // Catches all HTTP exceptions and returns a consistent error shape
  app.useGlobalFilters(new HttpExceptionFilter());

  // ─── Global Interceptor ─────────────────────────────────────────────
  // Wraps all responses in a standard { success, data, message } format
  app.useGlobalInterceptors(new TransformInterceptor());

  // ─── Swagger API Documentation ──────────────────────────────────────
  const config = new DocumentBuilder()
    .setTitle('Product Management API')
    
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'JWT-auth',
    )
    .addTag('Auth', 'Authentication endpoints')
    .addTag('Users', 'User management endpoints')
    .addTag('Categories', 'Category management endpoints')
    .addTag('Products', 'Product management endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // ─── Start Server ───────────────────────────────────────────────────
  const port = process.env.APP_PORT || 3000;
  await app.listen(port);

  const logger = app.get(LoggerService);
  logger.log(`Application is running on: http://localhost:${port}/api`);
  logger.log(`Swagger Docs available at: http://localhost:${port}/api/docs`);
}
bootstrap();
