import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Global HTTP Exception Filter
 * CLI command to generate: nest g filter common/filters/http-exception
 *
 * Catches ALL HttpExceptions thrown anywhere in the app and returns
 * a consistent error response shape instead of NestJS's default format.
 *
 * Response shape:
 * {
 *   success: false,
 *   statusCode: 404,
 *   message: "User not found",
 *   path: "/api/users/99",
 *   timestamp: "2024-01-01T00:00:00.000Z"
 * }
 */
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    // Extract message — can be string or object (from ValidationPipe)
    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : (exceptionResponse as any).message || exception.message;

    const errorResponse = {
      success: false,
      statusCode: status,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    };

    this.logger.error(
      `${request.method} ${request.url} → ${status}`,
      JSON.stringify(message),
    );

    response.status(status).json(errorResponse);
  }
}
