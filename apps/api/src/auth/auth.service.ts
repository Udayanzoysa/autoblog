import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { AuditAction, AuditLogService } from '../audit-logs/audit-log.service';
import { ErrorCode } from '../common/errors/error-codes';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { AuthenticatedUser, JwtPayload } from './types/authenticated-user';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly auditLog: AuditLogService,
  ) {}

  async login(dto: LoginDto, ipAddress?: string): Promise<LoginResponseDto> {
    const user = await this.usersService.findByEmailWithSecret(dto.email);

    // Hash comparison runs even when the user is missing so response timing
    // does not reveal whether an email is registered.
    const storedHash =
      user?.passwordHash ??
      '$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinv';
    const passwordMatches = await bcrypt.compare(dto.password, storedHash);

    if (!user || !passwordMatches || user.status !== UserStatus.ACTIVE) {
      await this.auditLog.record({
        action: AuditAction.LOGIN_FAILED,
        entity: 'User',
        userId: user?.id,
        metadata: { email: dto.email },
        ipAddress,
      });
      this.logger.warn(`Failed login attempt for ${dto.email}`);

      throw new UnauthorizedException({
        error: ErrorCode.INVALID_CREDENTIALS,
        message: 'Invalid email or password',
      });
    }

    await this.auditLog.record({
      action: AuditAction.LOGIN_SUCCESS,
      entity: 'User',
      entityId: user.id,
      userId: user.id,
      ipAddress,
    });

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return {
      accessToken: await this.jwtService.signAsync(payload),
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN', '24h'),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  getProfile(user: AuthenticatedUser): AuthenticatedUser {
    return user;
  }
}
