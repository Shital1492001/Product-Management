import { PartialType } from '@nestjs/swagger';
import { CreateProductDto } from './create-product.dto';

/**
 * Update Product DTO
 * CLI command: nest g class products/dto/update-product.dto --no-spec
 */
export class UpdateProductDto extends PartialType(CreateProductDto) {}
