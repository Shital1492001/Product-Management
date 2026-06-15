import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsNotEmpty } from 'class-validator';

/**
 * Change Role DTO
 * Sirf role update ke liye — ADMIN hi use kar sakta hai.
 *
 * Example request body:
 * { "roleId": <roleId from roles table> }
 */
export class ChangeRoleDto {
  @ApiProperty({
    description: 'New roleId to assign from roles table',
  })
  @IsNotEmpty({ message: 'RoleId is required' })
  @IsNumber({}, { message: 'RoleId must be a number' })
  roleId: number;
}
