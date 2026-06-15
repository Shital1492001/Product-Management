import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  Query,
  ForbiddenException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { JwtAuthGuard } from '../common/guards/authentication.guard';
import { PermissionsGuard } from '../common/guards/authorization.guard';
import { RequirePermission } from '../common/decorators/require-permission.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Products')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // ─── POST /api/products ── ALL ────────────────────────────────────────
  @ApiOperation({ summary: '[ALL] Create a new product' })
  @RequirePermission('create_product')
  @Post()
  create(
    @Body() createProductDto: CreateProductDto,
    @CurrentUser('id') userId: number,
  ) {
    return this.productsService.create(createProductDto, userId);
  }

  @ApiOperation({ summary: '[ALL] Create a new products' })
  @RequirePermission('create_product')
  @Post('/bulk')
createBulk(
  @Body() products: CreateProductDto[],
  @CurrentUser('id') userId: number,
) {
  return this.productsService.createBulk(products, userId);
}

  // ─── GET /api/products ── ALL (paginated + filterable) ────────────────
  @ApiOperation({ summary: '[ALL] Get all active products (paginated + filterable)' })
  @RequirePermission('read_product')
  @Get()
  findAll(@Query() query: ProductQueryDto) {
    return this.productsService.findAll(query);
  }

  // ─── GET /api/products/:id ── ALL ────────────────────────────────────
  @ApiOperation({ summary: '[ALL] Get a single active product by ID' })
  @ApiParam({ name: 'id', type: Number })
  @RequirePermission('read_product')
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  // ─── PATCH /api/products/:id ── ADMIN+MANAGER(any) | USER(own only) ──
  @ApiOperation({ summary: '[ALL] Update a product (USER: own only)' })
  @ApiParam({ name: 'id', type: Number })
  @RequirePermission('update_product')
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
    @CurrentUser() currentUser: any,
  ) {
    const product = await this.productsService.findOne(id);
    if (product.createdById !== currentUser.id) {
      throw new ForbiddenException(
        'Access denied. You can only update products you created.',
      );
    }
    return this.productsService.update(id, updateProductDto);
  }


  // ─── DELETE /api/products/:id ── SOFT DELETE ──────────────────────────
  @ApiOperation({ summary: '[ALL] Soft delete a product (USER: own only, sets isDeleted = true)' })
  @ApiParam({ name: 'id', type: Number })
  @RequirePermission('delete_product')
  @Delete(':id')
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() currentUser: any,
  ) {
    const product = await this.productsService.findOne(id);
    if (product.createdById !== currentUser.id) {
      throw new ForbiddenException(
        'Access denied. You can only delete products you created.',
      );
    }
    return this.productsService.remove(id);
  }
}
