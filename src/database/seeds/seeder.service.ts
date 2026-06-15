import { Injectable, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Role } from '../../roles/entities/role.entity';
import { Permission } from '../../permissions/entities/permission.entity';

/**
 * Database Seeder Service
 *
 * App start hone par automatically pehla ADMIN user banata hai.
 * OnApplicationBootstrap = App fully ready hone ke baad run hota hai.
 *
 * ⚠️  FIX: Password plain text dena hai — double hashing avoid karne ke liye.
 *     User entity ka @BeforeInsert() hook khud bcrypt hash karega.
 *     Agar yahan manually hash karein → @BeforeInsert bhi hash karega
 *     → Double hash → Login fail!
 */
@Injectable()
export class SeederService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionsRepository: Repository<Permission>,
  ) {}

  async onApplicationBootstrap() {
    await this.seedRoles();
    await this.seedPermissions();
    await this.seedAdminUser();
  }

  private async seedRoles(): Promise<void> {
    const rolesCount = await this.rolesRepository.count();
    
    if (rolesCount === 0) {
      this.logger.log('No roles found. Creating default roles...');

      const roles = [
        { name: 'admin', description: 'Full access to everything' },
        { name: 'manager', description: 'Can manage products and categories' },
        { name: 'user', description: 'Basic user access' },
      ];

      for (const roleData of roles) {
        const role = this.rolesRepository.create(roleData);
        await this.rolesRepository.save(role);
      }

      this.logger.log('   Default roles created!');
    } else {
      this.logger.log(`   Roles already exist (${rolesCount}). Skipping seed.`);
    }
  }

  private async seedPermissions(): Promise<void> {
    // const permissionsCount = await this.permissionsRepository.count();
    
    // if (permissionsCount === 0) {
    //   this.logger.log('No permissions found. Creating default permissions...');

      const roles = await this.rolesRepository.find();

      const permissionData = [
        {
          role: roles.find(r => r.name === 'admin'),
          permissions: [
            'create_user', 'read_user', 'update_user', 'delete_user',
            'create_product', 'read_product', 'update_product', 'delete_product',
            'create_category', 'read_category', 'update_category', 'delete_category',
          ],
        },
        {
          role: roles.find(r => r.name === 'manager'),
          permissions: [
            'create_product', 'read_product', 'update_product', 'delete_product',
            'create_category', 'read_category', 'update_category', 'delete_category',
            'read_user',
          ],
        },
        {
          role: roles.find(r => r.name === 'user'),
          permissions: [
            'read_product', 'read_category','create_product','update_product','delete_product'
          ],
        },
      ];

     for (const data of permissionData) {
    if (!data.role) continue;

    const existingPermission = await this.permissionsRepository.findOne({
      where: { roleId: data.role.id },
    });

    if (!existingPermission) {
      // Insert
      const permission = this.permissionsRepository.create({
        role: data.role,
        roleId: data.role.id,
        permissions: data.permissions,
      });

      await this.permissionsRepository.save(permission);

      this.logger.log(
        `Permissions created for role: ${data.role.name}`,
      );
    } else {
      // Update
      existingPermission.permissions = data.permissions;

      await this.permissionsRepository.save(existingPermission);

      this.logger.log(
        `Permissions updated for role: ${data.role.name}`,
      );
    }
  }

  this.logger.log('Permissions seeding completed!');
  }

  private async seedAdminUser(): Promise<void> {
    // Check karo koi admin already exist karta hai
    const adminRole = await this.rolesRepository.findOne({
      where: { name: 'admin' },
    });

    const adminExists = await this.usersRepository.findOne({
      where: { roleId: adminRole?.id },
    });

    if (!adminExists) {
      this.logger.log('No admin found. Creating default admin...');

      /**
       * ✅ CORRECT: Plain password do
       *    @BeforeInsert() ek baar hash karega → correct!
       *
       * ❌ WRONG (purana code tha):
       *    const hashedPassword = await bcrypt.hash('Admin@123', 10);
       *    { password: hashedPassword }
       *    → @BeforeInsert PHIR hash karega → double hash → login fail!
       */
      const admin = this.usersRepository.create({
        name: 'Super Admin',
        email: 'admin@example.com',
        password: 'Admin@123',   // ← Plain text — @BeforeInsert hash karega
        roleId: adminRole?.id,
        isActive: false,
      });

      await this.usersRepository.save(admin); // @BeforeInsert runs here → 1 hash ✅

      this.logger.log('   Default admin created!');
      this.logger.log('   Email    : admin@example.com');
      this.logger.log('   Password : Admin@123');
      this.logger.log('   Role     : ADMIN');
      this.logger.log('   Please change the password after first login!');
    } else {
      this.logger.log(`   Admin already exists (${adminExists.email}). Skipping seed.`);
    }
  }
}
