import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { AuditAction } from '../../common/enums/audit-action.enum';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { User } from './entities/user.entity';
import { ActivateUserDto } from './dto/activate-user.dto';
import { SuspendUserDto } from './dto/suspend-user.dto';

export type UserProfileResponse = {
  id: string;
  phone: string;
  firstName: string;
  lastName: string;
  role: User['role'];
  status: User['status'];
  isPhoneVerified: boolean;
  lastLoginAt: Date | null;
  activatedAt: Date | null;
  suspendedAt: Date | null;
};

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  findByPhone(phone: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { phone } });
  }

  findByReferralCode(referralCode: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { referralCode } });
  }

  create(userData: Partial<User>): Promise<User> {
    const user = this.usersRepository.create(userData);
    return this.usersRepository.save(user);
  }

  async getCurrentProfile(userId: string): Promise<UserProfileResponse> {
    const user = await this.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.toUserProfileResponse(user);
  }

  async activateUser(
    userId: string,
    dto?: ActivateUserDto,
    actorUserId?: string | null,
  ): Promise<UserProfileResponse> {
    const user = await this.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const previousStatus = user.status;
    user.status = AccountStatus.ACTIVE;
    user.activatedAt = new Date();
    if (dto?.activatedById) {
      user.activatedById = dto.activatedById;
    }

    const savedUser = await this.usersRepository.save(user);
    await this.logAudit(
      AuditAction.USER_ACTIVATED,
      actorUserId ?? dto?.activatedById ?? null,
      'USER',
      savedUser.id,
      { previousStatus, newStatus: savedUser.status },
    );
    return this.toUserProfileResponse(savedUser);
  }

  async suspendUser(
    userId: string,
    _dto?: SuspendUserDto,
    actorUserId?: string | null,
  ): Promise<UserProfileResponse> {
    const user = await this.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const previousStatus = user.status;
    user.status = AccountStatus.SUSPENDED;
    user.suspendedAt = new Date();

    const savedUser = await this.usersRepository.save(user);
    await this.logAudit(
      AuditAction.USER_SUSPENDED,
      actorUserId ?? null,
      'USER',
      savedUser.id,
      { previousStatus, newStatus: savedUser.status },
    );
    return this.toUserProfileResponse(savedUser);
  }

  async updateLastLoginAt(userId: string): Promise<void> {
    const user = await this.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.lastLoginAt = new Date();
    await this.usersRepository.save(user);
  }

  toUserProfileResponse(user: User): UserProfileResponse {
    return {
      id: user.id,
      phone: user.phone,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      status: user.status,
      isPhoneVerified: user.isPhoneVerified,
      lastLoginAt: user.lastLoginAt,
      activatedAt: user.activatedAt,
      suspendedAt: user.suspendedAt,
    };
  }

  private async logAudit(
    action: AuditAction,
    actorUserId: string | null,
    entityType: string,
    entityId: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    try {
      await this.auditLogsService.createLog({
        action,
        actorUserId,
        entityType,
        entityId,
        metadata: metadata ?? null,
      });
    } catch {
      // Audit must not break business flow in foundation mode.
    }
  }
}
