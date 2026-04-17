import * as argon2 from 'argon2';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { AuditAction } from '../../common/enums/audit-action.enum';
import { NetworkLinkStatus } from '../../common/enums/network-link-status.enum';
import { NetworkLinkType } from '../../common/enums/network-link-type.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { AuthConfig } from '../../config/auth.config';
import { ConfigService } from '@nestjs/config';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { NetworkLink } from '../network/entities/network-link.entity';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDriverDto } from './dto/register-driver.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import type { StringValue } from 'ms';
import { DataSource, In, Repository } from 'typeorm';

type AuthUserResponse = {
  id: string;
  phone: string;
  firstName: string;
  lastName: string;
  role: User['role'];
  status: User['status'];
  qrCodeToken?: string | null;
  referralCode?: string | null;
};

type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

type LoginResponse = AuthTokens & {
  user: AuthUserResponse;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly auditLogsService: AuditLogsService,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly dataSource: DataSource,
  ) {}

  async login(loginDto: LoginDto): Promise<LoginResponse> {
    // Authentifie l'utilisateur puis retourne immédiatement des tokens JWT.
    const user = await this.validateUserCredentials(
      loginDto.phone,
      loginDto.pin,
    );
    const tokens = await this.generateTokens(user);

    await this.usersService.updateLastLoginAt(user.id);
    await this.logAudit(AuditAction.LOGIN_SUCCESS, user.id, 'USER', user.id, {
      phone: user.phone,
      role: user.role,
    });

    return {
      ...tokens,
      user: this.toAuthUserResponse(user),
    };
  }

  async registerDriver(registerDto: RegisterDriverDto): Promise<LoginResponse> {
    // Foundation onboarding DRIVER: création du compte + éventuel lien de parrainage.
    const normalizedPhone = this.normalizePhone(registerDto.phone);
    const incomingReferralCode = registerDto.referralCode?.trim();

    if (
      incomingReferralCode !== undefined &&
      incomingReferralCode.length === 0
    ) {
      throw new BadRequestException('Invalid referral code');
    }

    // On garde user + lien referral dans une transaction pour éviter les états partiels.
    const user = await this.dataSource.transaction(async (manager) => {
      const usersRepository = manager.getRepository(User);
      const networkLinksRepository = manager.getRepository(NetworkLink);

      const existingUser = await usersRepository.findOne({
        where: { phone: normalizedPhone },
      });
      if (existingUser) {
        throw new ConflictException('Phone already exists');
      }

      let referrer: User | null = null;
      if (incomingReferralCode) {
        referrer = await usersRepository.findOne({
          where: { referralCode: incomingReferralCode },
        });

        if (!referrer) {
          throw new BadRequestException('Invalid referral code');
        }

        if (referrer.role !== UserRole.DRIVER) {
          throw new BadRequestException(
            'Referral code must belong to a driver',
          );
        }

        if (referrer.status !== AccountStatus.ACTIVE) {
          throw new BadRequestException('Referral driver must be active');
        }
      }

      const pinHash = await argon2.hash(registerDto.pin);
      const qrCodeToken = this.generateQrCodeToken();
      const referralCode =
        await this.generateUniqueReferralCode(usersRepository);

      const createdUser = usersRepository.create({
        firstName: registerDto.firstName.trim(),
        lastName: registerDto.lastName.trim(),
        phone: normalizedPhone,
        role: UserRole.DRIVER,
        status: AccountStatus.ACTIVE,
        isPhoneVerified: true,
        pinHash,
        qrCodeToken,
        referralCode,
        isTestAccount: false,
      });

      const savedUser = await usersRepository.save(createdUser);

      if (incomingReferralCode && referrer) {
        if (referrer.id === savedUser.id) {
          throw new BadRequestException('Self referral is not allowed');
        }

        const duplicateLink = await networkLinksRepository.findOne({
          where: {
            type: NetworkLinkType.REFERRAL,
            sourceUserId: referrer.id,
            targetDriverId: savedUser.id,
            status: In([NetworkLinkStatus.PENDING, NetworkLinkStatus.ACTIVE]),
          },
        });

        // Protection anti-doublon métier sur le parrainage actif/en attente.
        if (!duplicateLink) {
          const link = networkLinksRepository.create({
            type: NetworkLinkType.REFERRAL,
            status: NetworkLinkStatus.ACTIVE,
            sourceUserId: referrer.id,
            sourceOrganizationId: null,
            targetDriverId: savedUser.id,
            codeUsed: incomingReferralCode,
          });

          await networkLinksRepository.save(link);
        }
      }

      return savedUser;
    });

    const tokens = await this.generateTokens(user);
    await this.usersService.updateLastLoginAt(user.id);
    await this.logAudit(AuditAction.USER_CREATED, user.id, 'USER', user.id, {
      role: user.role,
      phone: user.phone,
    });

    return {
      ...tokens,
      user: this.toAuthUserResponse(user),
    };
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto): Promise<AuthTokens> {
    // Vérifie le refresh token puis émet une nouvelle paire access/refresh.
    const authConfig = this.getAuthConfig();

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(
        refreshTokenDto.refreshToken,
        {
          secret: authConfig.refreshSecret,
        },
      );
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.usersService.findById(payload.sub);

    if (!user || user.phone !== payload.phone) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    this.ensureAccountIsActive(user);

    return this.generateTokens(user);
  }

  async validateUserCredentials(phone: string, pin: string): Promise<User> {
    // Ne jamais exposer la raison précise d'échec pour éviter les fuites d'information.
    // console.log('[LOGIN DEBUG] Tentative de login pour phone:', phone);
    const user = await this.usersService.findByPhone(phone);
    // console.log('[LOGIN DEBUG] user trouvé:', !!user);
    // console.log('[LOGIN DEBUG] phone DB:', user?.phone);
    // console.log('[LOGIN DEBUG] status:', user?.status);
    // console.log('[LOGIN DEBUG] has pinHash:', !!user?.pinHash);

    if (!user) {
      await this.logAudit(AuditAction.LOGIN_FAILED, null, 'USER', null, {
        phone: this.normalizePhone(phone),
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPinValid = await argon2.verify(user.pinHash, pin);
    console.log('[LOGIN DEBUG] pin valide:', isPinValid);

    if (!isPinValid) {
      await this.logAudit(AuditAction.LOGIN_FAILED, null, 'USER', null, {
        phone: user.phone,
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    this.ensureAccountIsActive(user);

    return user;
  }

  async generateTokens(user: User): Promise<AuthTokens> {
    // Le payload JWT reste minimal et aligné avec les besoins des guards.
    const authConfig = this.getAuthConfig();
    const payload: JwtPayload = {
      sub: user.id,
      phone: user.phone,
      role: user.role,
      status: user.status,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: authConfig.accessSecret,
        expiresIn: authConfig.accessExpiresIn as StringValue,
      }),
      this.jwtService.signAsync(payload, {
        secret: authConfig.refreshSecret,
        expiresIn: authConfig.refreshExpiresIn as StringValue,
      }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  private ensureAccountIsActive(user: User): void {
    if (user.status !== AccountStatus.ACTIVE) {
      throw new ForbiddenException('Account is not active');
    }
  }

  private toAuthUserResponse(user: User): AuthUserResponse {
    return {
      id: user.id,
      phone: user.phone,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      status: user.status,
      qrCodeToken: user.qrCodeToken,
      referralCode: user.referralCode,
    };
  }

  private normalizePhone(phone: string): string {
    const clean = phone.replace(/\D/g, '');

    if (clean.startsWith('225')) {
      return `+${clean}`;
    }

    return `+225${clean}`;
  }

  private generateQrCodeToken(): string {
    const randomPart = Math.random().toString(36).slice(2, 10).toUpperCase();
    return `DRVQR-${Date.now()}-${randomPart}`;
  }

  private async generateUniqueReferralCode(
    usersRepository?: Repository<User>,
  ): Promise<string> {
    // Boucle bornée pour limiter les collisions tout en restant légère.
    const repository = usersRepository ?? this.usersService;

    for (let i = 0; i < 10; i += 1) {
      const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();
      const candidate = `DRVREF-${randomPart}`;

      const existing =
        repository instanceof Repository
          ? await repository.findOne({ where: { referralCode: candidate } })
          : await repository.findByReferralCode(candidate);

      if (!existing) {
        return candidate;
      }
    }

    throw new ConflictException('Unable to generate unique referral code');
  }

  private getAuthConfig(): AuthConfig {
    const authConfig = this.configService.get<AuthConfig>('auth');

    if (!authConfig) {
      throw new Error('Auth configuration is missing');
    }

    return authConfig;
  }

  private async logAudit(
    action: AuditAction,
    actorUserId: string | null,
    entityType: string,
    entityId: string | null,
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
