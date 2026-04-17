"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const account_status_enum_1 = require("../../common/enums/account-status.enum");
const audit_action_enum_1 = require("../../common/enums/audit-action.enum");
const audit_logs_service_1 = require("../audit-logs/audit-logs.service");
const user_entity_1 = require("./entities/user.entity");
let UsersService = class UsersService {
    usersRepository;
    auditLogsService;
    constructor(usersRepository, auditLogsService) {
        this.usersRepository = usersRepository;
        this.auditLogsService = auditLogsService;
    }
    findById(id) {
        return this.usersRepository.findOne({ where: { id } });
    }
    findByPhone(phone) {
        return this.usersRepository.findOne({ where: { phone } });
    }
    findByReferralCode(referralCode) {
        return this.usersRepository.findOne({ where: { referralCode } });
    }
    create(userData) {
        const user = this.usersRepository.create(userData);
        return this.usersRepository.save(user);
    }
    async getCurrentProfile(userId) {
        const user = await this.findById(userId);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return this.toUserProfileResponse(user);
    }
    async activateUser(userId, dto, actorUserId) {
        const user = await this.findById(userId);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const previousStatus = user.status;
        user.status = account_status_enum_1.AccountStatus.ACTIVE;
        user.activatedAt = new Date();
        if (dto?.activatedById) {
            user.activatedById = dto.activatedById;
        }
        const savedUser = await this.usersRepository.save(user);
        await this.logAudit(audit_action_enum_1.AuditAction.USER_ACTIVATED, actorUserId ?? dto?.activatedById ?? null, 'USER', savedUser.id, { previousStatus, newStatus: savedUser.status });
        return this.toUserProfileResponse(savedUser);
    }
    async suspendUser(userId, _dto, actorUserId) {
        const user = await this.findById(userId);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const previousStatus = user.status;
        user.status = account_status_enum_1.AccountStatus.SUSPENDED;
        user.suspendedAt = new Date();
        const savedUser = await this.usersRepository.save(user);
        await this.logAudit(audit_action_enum_1.AuditAction.USER_SUSPENDED, actorUserId ?? null, 'USER', savedUser.id, { previousStatus, newStatus: savedUser.status });
        return this.toUserProfileResponse(savedUser);
    }
    async updateLastLoginAt(userId) {
        const user = await this.findById(userId);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        user.lastLoginAt = new Date();
        await this.usersRepository.save(user);
    }
    toUserProfileResponse(user) {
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
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        audit_logs_service_1.AuditLogsService])
], UsersService);
//# sourceMappingURL=users.service.js.map