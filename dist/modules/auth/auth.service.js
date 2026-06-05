"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const argon2 = __importStar(require("argon2"));
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const jwt_1 = require("@nestjs/jwt");
const account_status_enum_1 = require("../../common/enums/account-status.enum");
const audit_action_enum_1 = require("../../common/enums/audit-action.enum");
const network_link_status_enum_1 = require("../../common/enums/network-link-status.enum");
const network_link_type_enum_1 = require("../../common/enums/network-link-type.enum");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const phone_util_1 = require("../../common/utils/phone.util");
const station_code_util_1 = require("../../common/utils/station-code.util");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const audit_logs_service_1 = require("../audit-logs/audit-logs.service");
const network_link_entity_1 = require("../network/entities/network-link.entity");
const organization_entity_1 = require("../organizations/entities/organization.entity");
const station_staff_assignment_entity_1 = require("../stations/entities/station-staff-assignment.entity");
const station_entity_1 = require("../stations/entities/station.entity");
const user_entity_1 = require("../users/entities/user.entity");
const users_service_1 = require("../users/users.service");
const typeorm_2 = require("typeorm");
let AuthService = class AuthService {
    organizationsRepository;
    auditLogsService;
    usersService;
    jwtService;
    configService;
    dataSource;
    constructor(organizationsRepository, auditLogsService, usersService, jwtService, configService, dataSource) {
        this.organizationsRepository = organizationsRepository;
        this.auditLogsService = auditLogsService;
        this.usersService = usersService;
        this.jwtService = jwtService;
        this.configService = configService;
        this.dataSource = dataSource;
    }
    async login(loginDto) {
        const user = await this.validateUserCredentials(loginDto.phone, loginDto.pin);
        const tokens = await this.generateTokens(user);
        await this.usersService.updateLastLoginAt(user.id);
        await this.logAudit(audit_action_enum_1.AuditAction.LOGIN_SUCCESS, user.id, 'USER', user.id, {
            phone: user.phone,
            role: user.role,
        });
        return {
            ...tokens,
            user: this.toAuthUserResponse(user),
        };
    }
    async loginStationCashier(dto) {
        const invalidCredentialsMessage = 'Invalid station code, phone or PIN';
        const normalizedStationCode = (0, station_code_util_1.normalizeStationCode)(dto.stationCode);
        const normalizedPhone = (0, phone_util_1.normalizePhoneNumber)(dto.phone);
        const station = await this.dataSource.getRepository(station_entity_1.Station).findOne({
            where: { stationCode: normalizedStationCode },
        });
        if (!station || station.status !== account_status_enum_1.AccountStatus.ACTIVE) {
            throw new common_1.UnauthorizedException(invalidCredentialsMessage);
        }
        const user = await this.usersService.findByPhone(normalizedPhone);
        if (!user || user.role !== user_role_enum_1.UserRole.CASHIER) {
            throw new common_1.UnauthorizedException(invalidCredentialsMessage);
        }
        if (user.status !== account_status_enum_1.AccountStatus.ACTIVE) {
            throw new common_1.UnauthorizedException(invalidCredentialsMessage);
        }
        const activeAssignment = await this.dataSource
            .getRepository(station_staff_assignment_entity_1.StationStaffAssignment)
            .findOne({
            where: {
                stationId: station.id,
                userId: user.id,
                isActive: true,
            },
        });
        if (!activeAssignment) {
            throw new common_1.UnauthorizedException(invalidCredentialsMessage);
        }
        const isPinValid = await argon2.verify(user.pinHash, dto.pin);
        if (!isPinValid) {
            throw new common_1.UnauthorizedException(invalidCredentialsMessage);
        }
        const tokens = await this.generateTokens(user);
        await this.usersService.updateLastLoginAt(user.id);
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
    async registerDriver(registerDto) {
        const normalizedPhone = this.normalizePhone(registerDto.phone);
        const incomingReferralCode = registerDto.referralCode?.trim();
        if (incomingReferralCode !== undefined &&
            incomingReferralCode.length === 0) {
            throw new common_1.BadRequestException('Invalid referral code');
        }
        const user = await this.dataSource.transaction(async (manager) => {
            const usersRepository = manager.getRepository(user_entity_1.User);
            const networkLinksRepository = manager.getRepository(network_link_entity_1.NetworkLink);
            const existingUser = await usersRepository.findOne({
                where: { phone: normalizedPhone },
            });
            if (existingUser) {
                throw new common_1.ConflictException('Phone already exists');
            }
            let referrer = null;
            if (incomingReferralCode) {
                referrer = await usersRepository.findOne({
                    where: { referralCode: incomingReferralCode },
                });
                if (!referrer) {
                    throw new common_1.BadRequestException('Invalid referral code');
                }
                if (referrer.role !== user_role_enum_1.UserRole.DRIVER) {
                    throw new common_1.BadRequestException('Referral code must belong to a driver');
                }
                if (referrer.status !== account_status_enum_1.AccountStatus.ACTIVE) {
                    throw new common_1.BadRequestException('Referral driver must be active');
                }
            }
            const pinHash = await argon2.hash(registerDto.pin);
            const qrCodeToken = this.generateQrCodeToken();
            const referralCode = await this.generateUniqueReferralCode(usersRepository);
            const createdUser = usersRepository.create({
                firstName: registerDto.firstName.trim(),
                lastName: registerDto.lastName.trim(),
                phone: normalizedPhone,
                role: user_role_enum_1.UserRole.DRIVER,
                status: account_status_enum_1.AccountStatus.ACTIVE,
                isPhoneVerified: true,
                pinHash,
                qrCodeToken,
                referralCode,
                isTestAccount: false,
            });
            const savedUser = await usersRepository.save(createdUser);
            if (incomingReferralCode && referrer) {
                if (referrer.id === savedUser.id) {
                    throw new common_1.BadRequestException('Self referral is not allowed');
                }
                const duplicateLink = await networkLinksRepository.findOne({
                    where: {
                        type: network_link_type_enum_1.NetworkLinkType.REFERRAL,
                        sourceUserId: referrer.id,
                        targetDriverId: savedUser.id,
                        status: (0, typeorm_2.In)([network_link_status_enum_1.NetworkLinkStatus.PENDING, network_link_status_enum_1.NetworkLinkStatus.ACTIVE]),
                    },
                });
                if (!duplicateLink) {
                    const link = networkLinksRepository.create({
                        type: network_link_type_enum_1.NetworkLinkType.REFERRAL,
                        status: network_link_status_enum_1.NetworkLinkStatus.ACTIVE,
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
        await this.logAudit(audit_action_enum_1.AuditAction.USER_CREATED, user.id, 'USER', user.id, {
            role: user.role,
            phone: user.phone,
        });
        return {
            ...tokens,
            user: this.toAuthUserResponse(user),
        };
    }
    async registerOrganizationOwner(registerDto) {
        const normalizedPhone = this.normalizePhone(registerDto.phone);
        const normalizedRccm = registerDto.rccm.trim().toUpperCase();
        const organizationName = registerDto.organizationName.trim();
        const organizationEmail = registerDto.email.trim().toLowerCase();
        const { user, organization } = await this.dataSource.transaction(async (manager) => {
            const usersRepository = manager.getRepository(user_entity_1.User);
            const organizationsRepository = manager.getRepository(organization_entity_1.Organization);
            const existingUser = await usersRepository.findOne({
                where: { phone: normalizedPhone },
            });
            if (existingUser) {
                throw new common_1.ConflictException('Phone already exists');
            }
            const existingOrganizationWithRccm = await organizationsRepository
                .createQueryBuilder('organization')
                .where('organization.rccm = :rccm', { rccm: normalizedRccm })
                .getOne();
            if (existingOrganizationWithRccm) {
                throw new common_1.ConflictException('RCCM already exists');
            }
            const existingOrganizationWithEmail = await organizationsRepository
                .createQueryBuilder('organization')
                .where('organization.email = :email', { email: organizationEmail })
                .getOne();
            if (existingOrganizationWithEmail) {
                throw new common_1.ConflictException('Organization email already exists');
            }
            const existingUserWithEmail = await usersRepository.findOne({
                where: { email: organizationEmail },
            });
            if (existingUserWithEmail) {
                throw new common_1.ConflictException('Email already exists');
            }
            const pinHash = await argon2.hash(registerDto.pin);
            const createdUser = usersRepository.create({
                firstName: registerDto.firstName.trim(),
                lastName: registerDto.lastName.trim(),
                phone: normalizedPhone,
                email: organizationEmail,
                role: user_role_enum_1.UserRole.ORG_OWNER,
                status: account_status_enum_1.AccountStatus.ACTIVE,
                isPhoneVerified: true,
                pinHash,
                qrCodeToken: null,
                referralCode: null,
                isTestAccount: false,
            });
            const savedUser = await usersRepository.save(createdUser);
            const affiliationCode = await this.generateUniqueOrganizationAffiliationCode(organizationsRepository);
            const createdOrganization = organizationsRepository.create({
                name: organizationName,
                rccm: normalizedRccm,
                email: organizationEmail,
                status: account_status_enum_1.AccountStatus.ACTIVE,
                vehicleCount: registerDto.vehicleCount ?? null,
                affiliationCode,
                ownerId: savedUser.id,
            });
            const savedOrganization = await organizationsRepository.save(createdOrganization);
            return { user: savedUser, organization: savedOrganization };
        });
        const tokens = await this.generateTokens(user);
        await this.usersService.updateLastLoginAt(user.id);
        await this.logAudit(audit_action_enum_1.AuditAction.USER_CREATED, user.id, 'USER', user.id, {
            role: user.role,
            phone: user.phone,
        });
        await this.logAudit(audit_action_enum_1.AuditAction.ORGANIZATION_CREATED, user.id, 'ORGANIZATION', organization.id, {
            ownerId: user.id,
            affiliationCode: organization.affiliationCode,
        });
        return {
            ...tokens,
            user: this.toAuthUserResponse(user),
            organization: this.toAuthOrganizationResponse(organization),
        };
    }
    async refreshToken(refreshTokenDto) {
        const authConfig = this.getAuthConfig();
        let payload;
        try {
            payload = await this.jwtService.verifyAsync(refreshTokenDto.refreshToken, {
                secret: authConfig.refreshSecret,
            });
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const user = await this.usersService.findById(payload.sub);
        if (!user || user.phone !== payload.phone) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        this.ensureAccountIsActive(user);
        return this.generateTokens(user);
    }
    async validateUserCredentials(phone, pin) {
        const normalizedPhone = this.normalizePhone(phone);
        const user = await this.usersService.findByPhone(normalizedPhone);
        if (!user) {
            await this.logAudit(audit_action_enum_1.AuditAction.LOGIN_FAILED, null, 'USER', null, {
                phone: normalizedPhone,
            });
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const isPinValid = await argon2.verify(user.pinHash, pin);
        if (!isPinValid) {
            await this.logAudit(audit_action_enum_1.AuditAction.LOGIN_FAILED, null, 'USER', null, {
                phone: user.phone,
            });
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        this.ensureAccountIsActive(user);
        return user;
    }
    async generateTokens(user) {
        const authConfig = this.getAuthConfig();
        const payload = {
            sub: user.id,
            phone: user.phone,
            role: user.role,
            status: user.status,
        };
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                secret: authConfig.accessSecret,
                expiresIn: authConfig.accessExpiresIn,
            }),
            this.jwtService.signAsync(payload, {
                secret: authConfig.refreshSecret,
                expiresIn: authConfig.refreshExpiresIn,
            }),
        ]);
        return {
            accessToken,
            refreshToken,
        };
    }
    ensureAccountIsActive(user) {
        if (user.status !== account_status_enum_1.AccountStatus.ACTIVE) {
            throw new common_1.ForbiddenException('Account is not active');
        }
    }
    toAuthUserResponse(user) {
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
    toAuthOrganizationResponse(organization) {
        return {
            id: organization.id,
            name: organization.name,
            rccm: organization.rccm,
            affiliationCode: organization.affiliationCode,
            status: organization.status,
        };
    }
    normalizePhone(phone) {
        const clean = phone.replace(/\D/g, '');
        const normalized = clean.startsWith('00') ? clean.slice(2) : clean;
        if (normalized.startsWith('225')) {
            return `+${normalized}`;
        }
        return `+225${normalized}`;
    }
    generateQrCodeToken() {
        const randomPart = Math.random().toString(36).slice(2, 10).toUpperCase();
        return `DRVQR-${Date.now()}-${randomPart}`;
    }
    async generateUniqueReferralCode(usersRepository) {
        const repository = usersRepository ?? this.usersService;
        for (let i = 0; i < 10; i += 1) {
            const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();
            const candidate = `DRVREF-${randomPart}`;
            const existing = repository instanceof typeorm_2.Repository
                ? await repository.findOne({ where: { referralCode: candidate } })
                : await repository.findByReferralCode(candidate);
            if (!existing) {
                return candidate;
            }
        }
        throw new common_1.ConflictException('Unable to generate unique referral code');
    }
    async generateUniqueOrganizationAffiliationCode(organizationsRepository) {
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
        throw new common_1.ConflictException('Unable to generate unique affiliation code');
    }
    generateCodeSuffix(length) {
        const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        const bytes = (0, crypto_1.randomBytes)(length);
        let result = '';
        for (let i = 0; i < length; i += 1) {
            result += alphabet[bytes[i] % alphabet.length];
        }
        return result;
    }
    getAuthConfig() {
        const authConfig = this.configService.get('auth');
        if (!authConfig) {
            throw new Error('Auth configuration is missing');
        }
        return authConfig;
    }
    async logAudit(action, actorUserId, entityType, entityId, metadata) {
        try {
            await this.auditLogsService.createLog({
                action,
                actorUserId,
                entityType,
                entityId,
                metadata: metadata ?? null,
            });
        }
        catch {
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(organization_entity_1.Organization)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        audit_logs_service_1.AuditLogsService,
        users_service_1.UsersService,
        jwt_1.JwtService,
        config_1.ConfigService,
        typeorm_2.DataSource])
], AuthService);
//# sourceMappingURL=auth.service.js.map