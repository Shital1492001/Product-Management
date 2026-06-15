import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PERMISSIONS_KEY } from '../decorators/require-permission.decorator';
import { Permission } from '../../permissions/entities/permission.entity';
import { User } from '../../users/entities/user.entity';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectRepository(Permission)
    private readonly permissionsRepository: Repository<Permission>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    // If no permissions are required, allow access
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user: User = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Get the user's roleId
    const roleId = user.roleId;

    if (!roleId) {
      throw new ForbiddenException('User does not have a role assigned');
    }

    // Fetch permissions for this role from the database
    const rolePermissions = await this.permissionsRepository.findOne({
      where: { roleId, isDeleted: false },
    });

    if (!rolePermissions) {
      throw new ForbiddenException('No permissions found for this role');
    }

    // Check if the user's role has all required permissions
    const hasAllPermissions = requiredPermissions.every(permission =>
      rolePermissions.permissions.includes(permission),
    );

    if (!hasAllPermissions) {
      throw new ForbiddenException(
        `Access Denied`,
      );
    }

    return true;
  }
}
