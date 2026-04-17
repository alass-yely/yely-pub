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
exports.KycService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const audit_action_enum_1 = require("../../common/enums/audit-action.enum");
const kyc_status_enum_1 = require("../../common/enums/kyc-status.enum");
const pagination_util_1 = require("../../common/utils/pagination.util");
const audit_logs_service_1 = require("../audit-logs/audit-logs.service");
const organization_entity_1 = require("../organizations/entities/organization.entity");
const station_entity_1 = require("../stations/entities/station.entity");
const kyc_record_entity_1 = require("./entities/kyc-record.entity");
let KycService = class KycService {
    kycRecordsRepository;
    stationsRepository;
    organizationsRepository;
    auditLogsService;
    constructor(kycRecordsRepository, stationsRepository, organizationsRepository, auditLogsService) {
        this.kycRecordsRepository = kycRecordsRepository;
        this.stationsRepository = stationsRepository;
        this.organizationsRepository = organizationsRepository;
        this.auditLogsService = auditLogsService;
    }
    async findAll(query) {
        const qb = this.kycRecordsRepository
            .createQueryBuilder('record')
            .orderBy('record.createdAt', 'DESC');
        if (query.entityType) {
            qb.andWhere('record.entityType = :entityType', {
                entityType: query.entityType,
            });
        }
        if (query.entityId) {
            qb.andWhere('record.entityId = :entityId', {
                entityId: query.entityId,
            });
        }
        if (query.status) {
            qb.andWhere('record.status = :status', {
                status: query.status,
            });
        }
        qb.skip((query.page - 1) * query.limit).take(query.limit);
        const [records, totalItems] = await qb.getManyAndCount();
        const targetsByKey = await this.loadTargetsForRecords(records);
        const data = records.map((record) => this.toResponse(record, targetsByKey));
        return (0, pagination_util_1.toPaginatedResponse)(data, query.page, query.limit, totalItems);
    }
    async findById(id) {
        const record = await this.kycRecordsRepository.findOne({ where: { id } });
        if (!record) {
            throw new common_1.NotFoundException('KYC record not found');
        }
        const target = await this.resolveTargetSummary(record.entityType, record.entityId, false);
        return this.toResponse(record, new Map([[this.targetKey(record), target]]));
    }
    async create(dto) {
        const entityType = this.normalizeEntityType(dto.entityType);
        await this.ensureTargetExists(entityType, dto.entityId);
        const record = this.kycRecordsRepository.create({
            entityType,
            entityId: dto.entityId,
            documentType: dto.documentType.trim(),
            documentUrl: dto.documentUrl.trim(),
            status: kyc_status_enum_1.KycStatus.PENDING,
            rejectionReason: null,
            reviewedAt: null,
            reviewedById: null,
        });
        const savedRecord = await this.kycRecordsRepository.save(record);
        const target = await this.resolveTargetSummary(entityType, dto.entityId, false);
        return this.toResponse(savedRecord, new Map([[this.targetKey(savedRecord), target]]));
    }
    async review(id, dto) {
        const record = await this.kycRecordsRepository.findOne({ where: { id } });
        if (!record) {
            throw new common_1.NotFoundException('KYC record not found');
        }
        const status = this.normalizeReviewStatus(dto.status);
        record.status = status;
        record.rejectionReason =
            status === kyc_status_enum_1.KycStatus.REJECTED ? (dto.rejectionReason ?? null) : null;
        record.reviewedById = dto.reviewedById ?? null;
        record.reviewedAt = new Date();
        await this.updateTargetKycStatus(record.entityType, record.entityId, status);
        const savedRecord = await this.kycRecordsRepository.save(record);
        await this.logAudit(status === kyc_status_enum_1.KycStatus.APPROVED
            ? audit_action_enum_1.AuditAction.KYC_APPROVED
            : audit_action_enum_1.AuditAction.KYC_REJECTED, dto.reviewedById ?? null, 'KYC_RECORD', savedRecord.id, {
            entityTypeTarget: savedRecord.entityType,
            entityIdTarget: savedRecord.entityId,
            status: savedRecord.status,
        });
        const target = await this.resolveTargetSummary(record.entityType, record.entityId, false);
        return this.toResponse(savedRecord, new Map([[this.targetKey(savedRecord), target]]));
    }
    normalizeEntityType(entityType) {
        if (entityType === 'STATION' || entityType === 'ORGANIZATION') {
            return entityType;
        }
        throw new common_1.BadRequestException('Unsupported KYC entityType');
    }
    normalizeReviewStatus(status) {
        if (status === kyc_status_enum_1.KycStatus.APPROVED || status === kyc_status_enum_1.KycStatus.REJECTED) {
            return status;
        }
        throw new common_1.BadRequestException('Review status must be APPROVED or REJECTED');
    }
    async ensureTargetExists(entityType, entityId) {
        if (entityType === 'STATION') {
            const station = await this.stationsRepository.findOne({ where: { id: entityId } });
            if (!station) {
                throw new common_1.NotFoundException('Station not found');
            }
            return;
        }
        const organization = await this.organizationsRepository.findOne({
            where: { id: entityId },
        });
        if (!organization) {
            throw new common_1.NotFoundException('Organization not found');
        }
    }
    async updateTargetKycStatus(entityType, entityId, status) {
        const normalizedType = this.normalizeEntityType(entityType);
        if (normalizedType === 'STATION') {
            const station = await this.stationsRepository.findOne({ where: { id: entityId } });
            if (!station) {
                throw new common_1.NotFoundException('Station not found');
            }
            station.kycStatus = status;
            await this.stationsRepository.save(station);
            return;
        }
        const organization = await this.organizationsRepository.findOne({
            where: { id: entityId },
        });
        if (!organization) {
            throw new common_1.NotFoundException('Organization not found');
        }
        organization.kycStatus = status;
        await this.organizationsRepository.save(organization);
    }
    async loadTargetsForRecords(records) {
        const stationIds = records
            .filter((record) => record.entityType === 'STATION')
            .map((record) => record.entityId);
        const organizationIds = records
            .filter((record) => record.entityType === 'ORGANIZATION')
            .map((record) => record.entityId);
        const [stations, organizations] = await Promise.all([
            stationIds.length
                ? this.stationsRepository.find({ where: { id: (0, typeorm_2.In)(stationIds) } })
                : Promise.resolve([]),
            organizationIds.length
                ? this.organizationsRepository.find({ where: { id: (0, typeorm_2.In)(organizationIds) } })
                : Promise.resolve([]),
        ]);
        const stationMap = new Map(stations.map((station) => [station.id, station]));
        const organizationMap = new Map(organizations.map((organization) => [organization.id, organization]));
        const targetMap = new Map();
        for (const record of records) {
            if (record.entityType === 'STATION') {
                const station = stationMap.get(record.entityId);
                targetMap.set(this.targetKey(record), station
                    ? {
                        type: 'STATION',
                        id: station.id,
                        name: station.name,
                        stationCode: station.stationCode,
                        status: station.status,
                        kycStatus: station.kycStatus,
                    }
                    : null);
                continue;
            }
            if (record.entityType === 'ORGANIZATION') {
                const organization = organizationMap.get(record.entityId);
                targetMap.set(this.targetKey(record), organization
                    ? {
                        type: 'ORGANIZATION',
                        id: organization.id,
                        name: organization.name,
                        affiliationCode: organization.affiliationCode,
                        status: organization.status,
                        kycStatus: organization.kycStatus,
                    }
                    : null);
            }
        }
        return targetMap;
    }
    async resolveTargetSummary(entityType, entityId, strict) {
        const normalizedType = this.normalizeEntityType(entityType);
        if (normalizedType === 'STATION') {
            const station = await this.stationsRepository.findOne({ where: { id: entityId } });
            if (!station) {
                if (strict) {
                    throw new common_1.NotFoundException('Station not found');
                }
                return null;
            }
            return {
                type: 'STATION',
                id: station.id,
                name: station.name,
                stationCode: station.stationCode,
                status: station.status,
                kycStatus: station.kycStatus,
            };
        }
        const organization = await this.organizationsRepository.findOne({
            where: { id: entityId },
        });
        if (!organization) {
            if (strict) {
                throw new common_1.NotFoundException('Organization not found');
            }
            return null;
        }
        return {
            type: 'ORGANIZATION',
            id: organization.id,
            name: organization.name,
            affiliationCode: organization.affiliationCode,
            status: organization.status,
            kycStatus: organization.kycStatus,
        };
    }
    toResponse(record, targetsByKey) {
        return {
            id: record.id,
            entityType: this.normalizeEntityType(record.entityType),
            entityId: record.entityId,
            documentType: record.documentType,
            documentUrl: record.documentUrl,
            status: record.status,
            rejectionReason: record.rejectionReason,
            reviewedById: record.reviewedById,
            reviewedAt: record.reviewedAt,
            target: targetsByKey.get(this.targetKey(record)) ?? null,
            createdAt: record.createdAt,
            updatedAt: record.updatedAt,
        };
    }
    targetKey(record) {
        return `${record.entityType}:${record.entityId}`;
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
exports.KycService = KycService;
exports.KycService = KycService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(kyc_record_entity_1.KycRecord)),
    __param(1, (0, typeorm_1.InjectRepository)(station_entity_1.Station)),
    __param(2, (0, typeorm_1.InjectRepository)(organization_entity_1.Organization)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        audit_logs_service_1.AuditLogsService])
], KycService);
//# sourceMappingURL=kyc.service.js.map