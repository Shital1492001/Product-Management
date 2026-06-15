import { PartialType } from '@nestjs/swagger';
import { CreateCategoryDto } from './create-category.dto';

/**
 * Update Category DTO
 * CLI command: nest g class categories/dto/update-category.dto --no-spec
 */
export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}
