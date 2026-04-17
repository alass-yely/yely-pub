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
exports.AuditLogsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const pagination_util_1 = require("../../common/utils/pagination.util");
const audit_log_entity_1 = require("./entities/audit-log.entity");
let AuditLogsService = class AuditLogsService {
    auditLogsRepository;
    constructor(auditLogsRepository) {
        this.auditLogsRepository = auditLogsRepository;
    }
    async createLog(params) {
        const log = this.auditLogsRepository.create({
            action: params.action,
            actorUserId: params.actorUserId ?? null,
            entityType: params.entityType ?? null,
            entityId: params.entityId ?? null,
            metadata: params.metadata ?? null,
            ipAddress: null,
            userAgent: null,
        });
        const savedLog = await this.auditLogsRepository.save(log);
        return this.toResponse(savedLog);
    }
    async findAll(query) {
        const qb = this.auditLogsRepository
            .createQueryBuilder('audit')
            .orderBy('audit.createdAt', 'DESC');
        if (query.action) {
            qb.andWhere('audit.action = :action', { action: query.action });
        }
        if (query.actorUserId) {
            qb.andWhere('audit.actorUserId = :actorUserId', {
                actorUserId: query.actorUserId,
            });
        }
        if (query.entityType?.trim()) {
            qb.andWhere('audit.entityType = :entityType', {
                entityType: query.entityType.trim(),
            });
        }
        if (query.entityId) {
            qb.andWhere('audit.entityId = :entityId', {
                entityId: query.entityId,
            });
        }
        qb.skip((query.page - 1) * query.limit).take(query.limit);
        const [logs, totalItems] = await qb.getManyAndCount();
        return (0, pagination_util_1.toPaginatedResponse)(logs.map((log) => this.toResponse(log)), query.page, query.limit, totalItems);
    }
    async findById(id) {
        const log = await this.auditLogsRepository.findOne({ where: { id } });
        if (!log) {
            throw new common_1.NotFoundException('Audit log not found');
        }
        return this.toResponse(log);
    }
    toResponse(log) {
        return {
            id: log.id,
            action: log.action,
            actorUserId: log.actorUserId,
            entityType: log.entityType,
            entityId: log.entityId,
            metadata: log.metadata,
            createdAt: log.createdAt,
            updatedAt: log.updatedAt,
        };
    }
};
exports.AuditLogsService = AuditLogsService;
exports.AuditLogsService = AuditLogsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(audit_log_entity_1.AuditLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], AuditLogsService);
//# sourceMappingURL=audit-logs.service.js.map