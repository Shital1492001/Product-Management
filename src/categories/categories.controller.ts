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
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { JwtAuthGuard } from '../common/guards/authentication.guard';
import { PermissionsGuard } from '../common/guards/authorization.guard';
import { RequirePermission } from '../common/decorators/require-permission.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

@ApiTags('Categories')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  // ─── POST /api/categories ── ADMIN + MANAGER ─────────────────────────
  @ApiOperation({ summary: '[ADMIN, MANAGER] Create a new category' })
  @RequirePermission('create_category')
  @Post()
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoriesService.create(createCategoryDto);
  }

    @ApiOperation({ summary: '[ADMIN, MANAGER] Create a new categories' })
    @RequirePermission('create_category')
    @Post('/bulk')
  createBulk(
    @Body() category: CreateCategoryDto[],
    @CurrentUser('id') userId: number,
  ) {
    return this.categoriesService.createBulk(category, userId);
  }


  // ─── GET /api/categories ── ALL ──────────────────────────────────────
  @ApiOperation({ summary: '[ALL] Get all active categories' })
  @RequirePermission('read_category')
  @Get()
  findAll() {
    return this.categoriesService.findAll();
  }

  // ─── GET /api/categories/:id ── ALL ──────────────────────────────────
  @ApiOperation({ summary: '[ALL] Get a category by ID (includes products)' })
  @ApiParam({ name: 'id', type: Number })
  @RequirePermission('read_category')
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.findOne(id);
  }

  // ─── PATCH /api/categories/:id ── ADMIN + MANAGER ────────────────────
  @ApiOperation({ summary: '[ADMIN, MANAGER] Update a category' })
  @ApiParam({ name: 'id', type: Number })
  @RequirePermission('update_category')
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoriesService.update(id, updateCategoryDto);
  }


  // ─── DELETE /api/categories/:id ── ADMIN only (SOFT DELETE) ──────────
  @ApiOperation({ summary: '[ADMIN] Soft delete a category (sets isDeleted = true)' })
  @ApiParam({ name: 'id', type: Number })
  @RequirePermission('delete_category')
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.remove(id);
  }
}
