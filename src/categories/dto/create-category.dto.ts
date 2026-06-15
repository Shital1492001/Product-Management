import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * Create Category DTO
 * CLI command: nest g class categories/dto/create-category.dto --no-spec
 */
export class CreateCategoryDto {
  @ApiProperty({ example: 'Electronics', description: 'Unique category name' })
  @IsNotEmpty({ message: 'Category name is required' })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({ example: 'All electronic gadgets and devices' })
  @IsOptional()
  @IsString()
  description?: string;
}
