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
  ForbiddenException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangeRoleDto } from './dto/change-role.dto';
import { JwtAuthGuard } from '../common/guards/authentication.guard';
import { PermissionsGuard } from '../common/guards/authorization.guard';
import { RequirePermission } from '../common/decorators/require-permission.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Users')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // ─── POST /api/users ── ADMIN only ────────────────────────────────────
  @ApiOperation({ summary: '[ADMIN] Create a new user' })
  @RequirePermission('create_user')
  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  // ─── GET /api/users ── ADMIN + MANAGER ───────────────────────────────
  @ApiOperation({ summary: '[ADMIN, MANAGER] Get all active users' })
  @RequirePermission('read_user')
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  // ─── GET /api/users/profile ── ALL ────────────────────────────────────
  @ApiOperation({ summary: '[ALL] Get my own profile' })
  @Get('profile')
  getProfile(@CurrentUser() user: any) {
    return this.usersService.findOne(user.id);
  }

  // ─── GET /api/users/:id ── ADMIN + MANAGER ───────────────────────────
  @ApiOperation({ summary: '[ADMIN, MANAGER] Get a user by ID' })
  @ApiParam({ name: 'id', type: Number })
  @RequirePermission('read_user')
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  // ─── PATCH /api/users/:id ── ADMIN (any) | USER (own only) ───────────
  @ApiOperation({ summary: '[ADMIN] or [USER own only] Update a user' })
  @ApiParam({ name: 'id', type: Number })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() currentUser: any,
  ) {
    if (currentUser.id !== id) {
      throw new ForbiddenException(
        'Access denied. Users can only update their own profile.',
      );
    }
    return this.usersService.update(id, updateUserDto);
  }

  // ─── PATCH /api/users/:id/role ── ADMIN only ─────────────────────────
  @ApiOperation({ summary: '[ADMIN] Change a user role (promote / demote)' })
  @ApiParam({ name: 'id', type: Number })
  @RequirePermission('update_user')
  @Patch(':id/role')
  changeRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() changeRoleDto: ChangeRoleDto,
    @CurrentUser('id') currentUserId: number,
  ) {
    return this.usersService.changeRole(id, changeRoleDto, currentUserId);
  }


  // ─── DELETE /api/users/:id ── ADMIN only (SOFT DELETE) ────────────────
  @ApiOperation({ summary: '[ADMIN] Soft delete a user (sets isDeleted = true)' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'User soft deleted — isDeleted set to true, record still in DB' })
  @ApiResponse({ status: 403, description: 'Forbidden — requires ADMIN role' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @RequirePermission('delete_user')
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }
}
