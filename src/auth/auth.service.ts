import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { User } from '../users/entities/user.entity';
import { LoggerService } from 'src/common/logger/logger.service';

/**
 * Auth Service
 * CLI command: nest g service auth
 *
 * Handles:
 * - User registration (creates user with hashed password)
 * - User login (validates credentials and returns JWT)
 */
@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly logger: LoggerService,
  ) {}

  // ─── REGISTER ─────────────────────────────────────────────────────────
  async register(registerDto: RegisterDto): Promise<{
    message: string;
    user: Partial<User>;
  }> {
    this.logger.log(`Register attempt for email: ${registerDto.email}`);

    // Check if email is already registered
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      this.logger.warn(`Registration failed — email already registered: ${registerDto.email}`);
      throw new ConflictException('Email already registered');
    }

    // Create user — password will be hashed by @BeforeInsert in User entity
    const user = await this.usersService.create(registerDto);
    // const accessToken = this.generateToken(user);
    this.logger.log(`User registered successfully — ID: ${user.id}, Email: ${user.email}`);

    return {
      message: 'Registration successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        roleId: user.roleId,
      }
    };
  }

  // ─── LOGIN ────────────────────────────────────────────────────────────
  async login(loginDto: LoginDto): Promise<{
    message: string;
    user: Partial<User>;
    accessToken: string;
  }> {
    this.logger.log(`Login attempt for email: ${loginDto.email}`);

    // Find user by email (must include password for comparison)
    const user = await this.usersService.findByEmail(loginDto.email);

    // Validate credentials
    if (!user || !(await bcrypt.compare(loginDto.password, user.password))) {
      this.logger.warn(`Login failed — invalid credentials for email: ${loginDto.email}`);
      throw new UnauthorizedException('Invalid email or password');
    }
    
    if (user.isActive) {
      this.logger.warn(`Login failed — account deleted for email: ${loginDto.email}`);
      throw new UnauthorizedException('Account has been deleted');
    }

    const accessToken = this.generateToken(user);
    this.logger.log(`User logged in successfully — ID: ${user.id}, Email: ${user.email}, RoleId: ${user.roleId}`);

    return {
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        roleId: user.roleId,
      },
      accessToken,
    };
  }

  // ─── GENERATE JWT ─────────────────────────────────────────────────────
  private generateToken(user: User): string {
    // The payload is encoded in the JWT — will be decoded by JwtStrategy.validate()
    const payload = {
      sub: user.id,    // 'sub' is the JWT standard claim for subject (user ID)
      email: user.email,
      roleId: user.roleId,
    };
    return this.jwtService.sign(payload);
  }
}
