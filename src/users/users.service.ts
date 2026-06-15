import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { Role } from '../roles/entities/role.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangeRoleDto } from './dto/change-role.dto';
import { LoggerService } from '../common/logger/logger.service';
import { of } from 'rxjs';

/**
 * Users Service
 * CLI command: nest g service users
 *
 *  Delete Strategy: isActive boolean column
 *  isActive = false → Active record  (shown in all queries)
 *  isActive = true  → Deleted   (excluded from all queries)
 *
 * Every find() must include WHERE isActive = false
 */
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>,
    private readonly logger: LoggerService,
  ) {}

  // ─── CREATE ───────────────────────────────────────────────────────────
  async create(createUserDto: CreateUserDto): Promise<User> {
    this.logger.log(`Creating new user with email: ${createUserDto.email}`);
    try {
      const existingUser = await this.usersRepository.findOne({
        where: { email: createUserDto.email },
      });
      if (existingUser) {
        this.logger.warn(`Create user failed — email already in use: ${createUserDto.email}`);
        throw new ConflictException('Email already in use');
      }

      // Fetch default user role from database if roleId not provided
      let roleId = createUserDto.roleId;
      if (!roleId) {
        const defaultRole = await this.rolesRepository.findOne({
          where: { name: 'user' },
        });
        if (!defaultRole) {
          throw new BadRequestException('Default user role not found in database');
        }
        roleId = defaultRole.id;
      }

      const userData = {
        ...createUserDto,
        roleId,
      };

      const user = this.usersRepository.create(userData);
      const saved = await this.usersRepository.save(user);
      this.logger.log(`User created successfully — ID: ${saved.id}, Email: ${saved.email}, RoleId: ${saved.roleId}`);
      return saved;
    } catch (err) {
      if (err instanceof ConflictException) throw err;
      if(err instanceof Error){
        this.logger.error(`Failed to create user with email: ${createUserDto.email}`, err.stack);
      }
      else{
        this.logger.error(`Failed to create user with email: ${createUserDto.email}`);
      }
      
      throw err;
    }
  }

  // ─── READ ALL (only active users) ────────────────────────────────────
  async findAll(): Promise<User[]> {
    this.logger.log('Fetching all active users');
    try {
      return await this.usersRepository.find({
        where: { isActive: false },     
        select: ['id', 'name', 'email', 'roleId', 'createdAt', 'isActive'],
        order: { createdAt: 'DESC' },
      });
    } catch (err) {
      if(err instanceof Error){
      this.logger.error('Failed to fetch users from DB', err.stack);
      }
      else{
         this.logger.error('Failed to fetch users from DB')
      }
      throw err;
    }
  }

  // ─── READ ONE (active only — for API response, no password) ──────────
  async findOne(id: number): Promise<User> {
    this.logger.log(`Fetching user by ID: ${id}`);
    try {
      const user = await this.usersRepository.findOne({
        where: { id, isActive: false },
        select: ['id', 'name', 'email', 'roleId', 'createdAt', 'isActive'],
      });
      if (!user) {
        this.logger.warn(`User #${id} not found or is deleted`);
        throw new NotFoundException(`User #${id} not found`);
      }
      return user;
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      if(err instanceof Error){
      this.logger.error(`Failed to fetch user #${id}`, err.stack);
      }
      else{
        this.logger.error(`failed to fetch user #${id}`)
      }
      throw err;
    }
  }

  // ─── READ ONE WITH PASSWORD (internal use only — for update/auth) ────
  /**
   * Password ke saath full user object laata hai.
   * Ye sirf internally use hoti hai (update, changeRole, restore).
   * API response mein kabhi password nahi bhejte.
   */
  private async findOneWithPassword(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id, isActive: false },
      // No select → all fields including password
    });
    if (!user) {
      throw new NotFoundException(`User #${id} not found`);
    }
    return user;
  }

  // ─── FIND BY EMAIL (used in auth — only active users can login) ────────
  async findByEmail(email: string): Promise<User | null> {
    this.logger.log(`Looking up user by email: ${email}`);
    try {
      return await this.usersRepository.findOne({
        where: { email, isActive: false }, // ← deleted users cannot login
      });
    } catch (err) {
      if(err instanceof Error){
      this.logger.error(`Failed to lookup user by email: ${email}`, err.stack);
      }
      else{
         this.logger.error(`Failed to lookup user by email: ${email}`)
      }
      throw err;
    }
  }

  // ─── UPDATE ───────────────────────────────────────────────────────────
  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    this.logger.log(`Updating user ID: ${id}`);
    try {
      // findOneWithPassword use karo — warna save() pe password undefined hoga
      // aur @BeforeUpdate hash corrupt kar dega!
      const user = await this.findOneWithPassword(id);

      if (updateUserDto.email && updateUserDto.email !== user.email) {
        const emailExists = await this.usersRepository.findOne({
          where: { email: updateUserDto.email },
        });
        if (emailExists) {
          this.logger.warn(`Update user #${id} failed — email already in use: ${updateUserDto.email}`);
          throw new ConflictException('Email already in use');
        }
      }

      Object.assign(user, updateUserDto);
      const updated = await this.usersRepository.save(user);
      this.logger.log(`User #${id} updated successfully`);
      return updated;
    } catch (err) {
      if (err instanceof NotFoundException || err instanceof ConflictException) throw err;
      if(err instanceof Error){
         this.logger.error(`Failed to update user #${id}`, err.stack);
      }
      this.logger.error(`Failed to update user #${id}`);
      throw err;
    }
  }

  // ─── DELETE ──────────────────────────────────────────────────────
  /**
   * Delete — isActive = true set karo.
   *
   * DB se record DELETE nahi hoga.
   * SQL: UPDATE users SET isActive = true WHERE id = ?
   *
   * findAll() / findOne() automatically is record ko skip karenge
   * kyunki wahan WHERE isActive = false condition hai.
   */
  async remove(id: number): Promise<{ message: string }> {
    this.logger.log(`deleting user ID: ${id}`);
    try {
      // findOneWithPassword use karo — save() pe @BeforeUpdate chalega
      // password field hona chahiye warna hash corrupt ho jaayega
      const user = await this.findOneWithPassword(id);

      user.isActive = true;
      await this.usersRepository.save(user);
      this.logger.log(`User #${id} deleted successfully`);

      return { message: `User #${id} has been deleted` };
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      if(err instanceof Error){
      this.logger.error(`Failed to delete user #${id}`, err.stack);
      }
      else{
        this.logger.error(`Failed to delete user #${id}`)
      }
      throw err;
    }
  }

  // ─── CHANGE ROLE ──────────────────────────────────────────────────────
  async changeRole(
    id: number,
    changeRoleDto: ChangeRoleDto,
    requestingUserId: number,
  ): Promise<User> {
    this.logger.log(`Changing role for user ID: ${id} to roleId ${changeRoleDto.roleId} (requested by user ID: ${requestingUserId})`);
    try {
      if (id === requestingUserId) {
        this.logger.warn(`User #${requestingUserId} tried to change their own role — rejected`);
        throw new BadRequestException(
          'You cannot change your own role. Ask another admin.',
        );
      }

      // findOneWithPassword use karo — save() pe password field chahiye
      const user = await this.findOneWithPassword(id);

      user.roleId = changeRoleDto.roleId;
      const updated = await this.usersRepository.save(user);
      this.logger.log(`User #${id} role changed to roleId ${changeRoleDto.roleId} successfully`);
      return updated;
    } catch (err) {
      if (err instanceof NotFoundException || err instanceof BadRequestException) throw err;
      if(err instanceof Error){
      this.logger.error(`Failed to change role for user #${id}`, err.stack);
      }
      else{
      this.logger.error(`Failed to change role for user #${id}`);
      }
      throw err;
    }
  }
}
