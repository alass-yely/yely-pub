import * as argon2 from 'argon2';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { AuditAction } from '../../common/enums/audit-action.enum';
import { NetworkLinkStatus } from '../../common/enums/network-link-status.enum';
import { NetworkLinkType } from '../../common/enums/network-link-type.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { normalizePhoneNumber } from '../../common/utils/phone.util';
import { normalizeStationCode } from '../../common/utils/station-code.util';
import { AuthConfig } from '../../config/auth.config';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { NetworkLink } from '../network/entities/network-link.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { StationStaffAssignment } from '../stations/entities/station-staff-assignment.entity';
import { Station } from '../stations/entities/station.entity';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDriverDto } from './dto/register-driver.dto';
import { RegisterOrganizationOwnerDto } from './dto/register-organization-owner.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { StationCashierLoginDto } from './dto/station-cashier-login.dto';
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

type StationCashierLoginResponse = AuthTokens & {
  user: Pick<AuthUserResponse, 'id' | 'firstName' | 'lastName' | 'phone' | 'role' | 'status'>;
  station: {
    id: string;
    name: string;
    stationCode: string;
  };
  mustSelectPump: true;
};

type AuthOrganizationResponse = {
  id: string;
  name: string;
  rccm: string;
  affiliationCode: string;
  status: Organization['status'];
};

type RegisterOrganizationOwnerResponse = AuthTokens & {
  user: AuthUserResponse;
  organization: AuthOrganizationResponse;
};

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Organization)
    private readonly organizationsRepository: Repository<Organization>,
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

  async loginStationCashier(
    dto: StationCashierLoginDto,
  ): Promise<StationCashierLoginResponse> {
    const invalidCredentialsMessage = 'Invalid station code, phone or PIN';
    const normalizedStationCode = normalizeStationCode(dto.stationCode);
    const normalizedPhone = normalizePhoneNumber(dto.phone);

    const station = await this.dataSource.getRepository(Station).findOne({
      where: { stationCode: normalizedStationCode },
    });
    if (!station || station.status !== AccountStatus.ACTIVE) {
      throw new UnauthorizedException(invalidCredentialsMessage);
    }

    const user = await this.usersService.findByPhone(normalizedPhone);
    if (!user || user.role !== UserRole.CASHIER) {
      throw new UnauthorizedException(invalidCredentialsMessage);
    }

    if (user.status !== AccountStatus.ACTIVE) {
      throw new UnauthorizedException(invalidCredentialsMessage);
    }

    const activeAssignment = await this.dataSource
      .getRepository(StationStaffAssignment)
      .findOne({
        where: {
          stationId: station.id,
          userId: user.id,
          isActive: true,
        },
      });
    if (!activeAssignment) {
      throw new UnauthorizedException(invalidCredentialsMessage);
    }

    const isPinValid = await argon2.verify(user.pinHash, dto.pin);
    if (!isPinValid) {
      throw new UnauthorizedException(invalidCredentialsMessage);
    }

    const tokens = await this.generateTokens(user);
    await this.usersService.updateLastLoginAt(user.id);
    // TODO(prod): emit audit log once audit policy is finalized.

    return {
      ...tokens,
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        status: user.status,
      },
      station: {
        id: station.id,
        name: station.name,
        stationCode: station.stationCode,
      },
      mustSelectPump: true,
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

  async registerOrganizationOwner(
    registerDto: RegisterOrganizationOwnerDto,
  ): Promise<RegisterOrganizationOwnerResponse> {
    const normalizedPhone = this.normalizePhone(registerDto.phone);
    const normalizedRccm = registerDto.rccm.trim().toUpperCase();
    const organizationName = registerDto.organizationName.trim();
    const organizationEmail = registerDto.email.trim().toLowerCase();

    const { user, organization } = await this.dataSource.transaction(
      async (manager) => {
        const usersRepository = manager.getRepository(User);
        const organizationsRepository = manager.getRepository(Organization);

        const existingUser = await usersRepository.findOne({
          where: { phone: normalizedPhone },
        });
        if (existingUser) {
          throw new ConflictException('Phone already exists');
        }

        const existingOrganizationWithRccm = await organizationsRepository
          .createQueryBuilder('organization')
          .where('organization.rccm = :rccm', { rccm: normalizedRccm })
          .getOne();
        if (existingOrganizationWithRccm) {
          throw new ConflictException('RCCM already exists');
        }

        const existingOrganizationWithEmail = await organizationsRepository
          .createQueryBuilder('organization')
          .where('organization.email = :email', { email: organizationEmail })
          .getOne();
        if (existingOrganizationWithEmail) {
          throw new ConflictException('Organization email already exists');
        }

        const existingUserWithEmail = await usersRepository.findOne({
          where: { email: organizationEmail },
        });
        if (existingUserWithEmail) {
          throw new ConflictException('Email already exists');
        }

        const pinHash = await argon2.hash(registerDto.pin);
        const createdUser = usersRepository.create({
          firstName: registerDto.firstName.trim(),
          lastName: registerDto.lastName.trim(),
          phone: normalizedPhone,
          email: organizationEmail,
          role: UserRole.ORG_OWNER,
          status: AccountStatus.ACTIVE,
          isPhoneVerified: true,
          pinHash,
          qrCodeToken: null,
          referralCode: null,
          isTestAccount: false,
        });
        const savedUser = await usersRepository.save(createdUser);

        const affiliationCode =
          await this.generateUniqueOrganizationAffiliationCode(
            organizationsRepository,
          );

        const createdOrganization = organizationsRepository.create({
          name: organizationName,
          rccm: normalizedRccm,
          email: organizationEmail,
          status: AccountStatus.ACTIVE,
          vehicleCount: registerDto.vehicleCount ?? null,
          affiliationCode,
          ownerId: savedUser.id,
        });
        const savedOrganization =
          await organizationsRepository.save(createdOrganization);

        return { user: savedUser, organization: savedOrganization };
      },
    );

    const tokens = await this.generateTokens(user);
    await this.usersService.updateLastLoginAt(user.id);

    await this.logAudit(AuditAction.USER_CREATED, user.id, 'USER', user.id, {
      role: user.role,
      phone: user.phone,
    });
    await this.logAudit(
      AuditAction.ORGANIZATION_CREATED,
      user.id,
      'ORGANIZATION',
      organization.id,
      {
        ownerId: user.id,
        affiliationCode: organization.affiliationCode,
      },
    );

    return {
      ...tokens,
      user: this.toAuthUserResponse(user),
      organization: this.toAuthOrganizationResponse(organization),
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
    const normalizedPhone = this.normalizePhone(phone);
    const user = await this.usersService.findByPhone(normalizedPhone);
    // console.log('[LOGIN DEBUG] user trouvé:', !!user);
    // console.log('[LOGIN DEBUG] phone DB:', user?.phone);
    // console.log('[LOGIN DEBUG] status:', user?.status);
    // console.log('[LOGIN DEBUG] has pinHash:', !!user?.pinHash);

    if (!user) {
      await this.logAudit(AuditAction.LOGIN_FAILED, null, 'USER', null, {
        phone: normalizedPhone,
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPinValid = await argon2.verify(user.pinHash, pin);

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

  private toAuthOrganizationResponse(
    organization: Organization,
  ): AuthOrganizationResponse {
    return {
      id: organization.id,
      name: organization.name,
      rccm: organization.rccm as string,
      affiliationCode: organization.affiliationCode,
      status: organization.status,
    };
  }

  private normalizePhone(phone: string): string {
    const clean = phone.replace(/\D/g, '');
    const normalized = clean.startsWith('00') ? clean.slice(2) : clean;

    if (normalized.startsWith('225')) {
      return `+${normalized}`;
    }

    return `+225${normalized}`;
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

  private async generateUniqueOrganizationAffiliationCode(
    organizationsRepository?: Repository<Organization>,
  ): Promise<string> {
    const repository = organizationsRepository ?? this.organizationsRepository;

    for (let i = 0; i < 20; i += 1) {
      const randomPart = this.generateCodeSuffix(8);
      const candidate = `ORGAF-${randomPart}`;

      const existing = await repository.findOne({
        where: { affiliationCode: candidate },
      });

      if (!existing) {
        return candidate;
      }
    }

    throw new ConflictException('Unable to generate unique affiliation code');
  }

  private generateCodeSuffix(length: number): string {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = randomBytes(length);
    let result = '';

    for (let i = 0; i < length; i += 1) {
      result += alphabet[bytes[i] % alphabet.length];
    }

    return result;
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
