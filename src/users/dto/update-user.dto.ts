import { PartialType } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto';

/**
 * Update User DTO
 * CLI command: nest g class users/dto/update-user.dto --no-spec
 *
 * PartialType makes ALL fields from CreateUserDto optional.
 * This is a NestJS utility that also preserves Swagger documentation.
 * This is the recommended pattern for PATCH endpoints.
 */
export class UpdateUserDto extends PartialType(CreateUserDto) {}
