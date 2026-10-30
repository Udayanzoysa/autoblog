import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, User, UserRole, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { AuditAction, AuditLogService } from '../audit-logs/audit-log.service';
import { ErrorCode } from '../common/errors/error-codes';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  async findAll(): Promise<UserResponseDto[]> {
    const users = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return users.map((user) => this.toResponse(user));
  }

  async findById(id: string): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException({
        error: ErrorCode.NOT_FOUND,
        message: 'User not found',
      });
    }
    return this.toResponse(user);
  }

  /** Returns the full record including the password hash — for AuthService only. */
  findByEmailWithSecret(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async create(dto: CreateUserDto): Promise<UserResponseDto> {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException({
        error: ErrorCode.EMAIL_CONFLICT,
        message: 'A user with this email already exists',
      });
    }

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        name: dto.name,
        role: dto.role ?? UserRole.BLOGGER,
        passwordHash: await bcrypt.hash(dto.password, BCRYPT_ROUNDS),
      },
    });

    await this.auditLog.record({
      action: AuditAction.USER_CREATED,
      entity: 'User',
      entityId: user.id,
      metadata: { email: user.email, role: user.role },
    });

    return this.toResponse(user);
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException({
        error: ErrorCode.NOT_FOUND,
        message: 'User not found',
      });
    }

    if (dto.email && dto.email !== user.email) {
      const conflict = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });
      if (conflict) {
        throw new ConflictException({
          error: ErrorCode.EMAIL_CONFLICT,
          message: 'A user with this email already exists',
        });
      }
    }

    // Demoting or deactivating the final Super Admin would lock everyone out (BR-004).
    const losesAdmin =
      user.role === UserRole.SUPER_ADMIN &&
      ((dto.role !== undefined && dto.role !== UserRole.SUPER_ADMIN) ||
        dto.status === UserStatus.INACTIVE);
    if (losesAdmin) {
      await this.assertNotLastActiveSuperAdmin(id);
    }

    const data: Prisma.UserUpdateInput = {
      email: dto.email,
      name: dto.name,
      role: dto.role,
      status: dto.status,
    };

    if (dto.password) {
      data.passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    }

    const updated = await this.prisma.user.update({ where: { id }, data });
    return this.toResponse(updated);
  }

  async remove(id: string, requesterId: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException({
        error: ErrorCode.NOT_FOUND,
        message: 'User not found',
      });
    }

    if (id === requesterId) {
      throw new BadRequestException({
        error: ErrorCode.VALIDATION_ERROR,
        message: 'You cannot delete your own account',
      });
    }

    if (user.role === UserRole.SUPER_ADMIN) {
      await this.assertNotLastActiveSuperAdmin(id);
    }

    await this.prisma.user.delete({ where: { id } });

    await this.auditLog.record({
      action: AuditAction.USER_DELETED,
      userId: requesterId,
      entity: 'User',
      entityId: id,
      metadata: { email: user.email, role: user.role },
    });
  }

  private async assertNotLastActiveSuperAdmin(
    excludeUserId: string,
  ): Promise<void> {
    const remaining = await this.prisma.user.count({
      where: {
        role: UserRole.SUPER_ADMIN,
        status: UserStatus.ACTIVE,
        id: { not: excludeUserId },
      },
    });

    if (remaining === 0) {
      throw new ConflictException({
        error: ErrorCode.LAST_ADMIN,
        message: 'The last active Super Admin cannot be removed or demoted',
      });
    }
  }

  /** Strips the password hash before any value leaves the service (FR-USER-005). */
  private toResponse(user: User): UserResponseDto {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
