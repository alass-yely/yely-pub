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
exports.OrganizationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const account_status_enum_1 = require("../../common/enums/account-status.enum");
const audit_action_enum_1 = require("../../common/enums/audit-action.enum");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const pagination_util_1 = require("../../common/utils/pagination.util");
const audit_log_entity_1 = require("../audit-logs/entities/audit-log.entity");
const users_service_1 = require("../users/users.service");
const organization_lead_entity_1 = require("./entities/organization-lead.entity");
const organization_entity_1 = require("./entities/organization.entity");
let OrganizationsService = class OrganizationsService {
    organizationsRepository;
    organizationLeadsRepository;
    auditLogsRepository;
    usersService;
    constructor(organizationsRepository, organizationLeadsRepository, auditLogsRepository, usersService) {
        this.organizationsRepository = organizationsRepository;
        this.organizationLeadsRepository = organizationLeadsRepository;
        this.auditLogsRepository = auditLogsRepository;
        this.usersService = usersService;
    }
    async findAll(query) {
        const qb = this.organizationsRepository
            .createQueryBuilder('organization')
            .leftJoinAndSelect('organization.owner', 'owner')
            .orderBy('organization.name', 'ASC');
        if (query.q?.trim()) {
            qb.andWhere('(organization.name ILIKE :q OR organization.affiliationCode ILIKE :q)', { q: `%${query.q.trim()}%` });
        }
        if (query.status?.trim()) {
            qb.andWhere('organization.status = :status', {
                status: query.status.trim().toUpperCase(),
            });
        }
        qb.skip((query.page - 1) * query.limit).take(query.limit);
        const [organizations, totalItems] = await qb.getManyAndCount();
        const data = organizations.map((organization) => this.toResponse(organization));
        return (0, pagination_util_1.toPaginatedResponse)(data, query.page, query.limit, totalItems);
    }
    async findById(id) {
        const organization = await this.organizationsRepository.findOne({
            where: { id },
            relations: { owner: true },
        });
        if (!organization) {
            throw new common_1.NotFoundException('Organization not found');
        }
        return this.toResponse(organization);
    }
    async create(dto) {
        await this.ensureUniqueAffiliationCode(dto.affiliationCode);
        await this.validateOwner(dto.ownerId);
        const normalizedRccm = dto.rccm?.trim();
        if (!normalizedRccm) {
            throw new common_1.BadRequestException('RCCM is required');
        }
        const organization = this.organizationsRepository.create({
            name: dto.name,
            affiliationCode: dto.affiliationCode,
            ownerId: dto.ownerId,
            rccm: normalizedRccm,
            legalRepresentativeName: dto.legalRepresentativeName ?? null,
        });
        await this.organizationsRepository.save(organization);
        await this.logAudit(audit_action_enum_1.AuditAction.ORGANIZATION_CREATED, null, 'ORGANIZATION', organization.id, {
            ownerId: organization.ownerId,
            affiliationCode: organization.affiliationCode,
        });
        return this.findById(organization.id);
    }
    async createLead(dto) {
        const lead = this.organizationLeadsRepository.create({
            organizationName: dto.organizationName.trim(),
            contactName: dto.contactName.trim(),
            phone: dto.phone.trim(),
            email: dto.email?.trim() ?? null,
            fleetSize: dto.fleetSize ?? null,
            status: 'RECEIVED',
        });
        const savedLead = await this.organizationLeadsRepository.save(lead);
        return {
            organizationName: savedLead.organizationName,
            contactName: savedLead.contactName,
            phone: savedLead.phone,
            email: savedLead.email,
            fleetSize: savedLead.fleetSize,
            status: 'RECEIVED',
        };
    }
    async update(id, dto) {
        const organization = await this.organizationsRepository.findOne({
            where: { id },
        });
        if (!organization) {
            throw new common_1.NotFoundException('Organization not found');
        }
        if (dto.affiliationCode !== undefined &&
            dto.affiliationCode !== organization.affiliationCode) {
            await this.ensureUniqueAffiliationCode(dto.affiliationCode, id);
            organization.affiliationCode = dto.affiliationCode;
        }
        if (dto.name !== undefined) {
            organization.name = dto.name;
        }
        if (dto.rccm !== undefined) {
            const normalizedRccm = dto.rccm.trim();
            if (!normalizedRccm) {
                throw new common_1.BadRequestException('RCCM cannot be empty');
            }
            organization.rccm = normalizedRccm;
        }
        if (dto.legalRepresentativeName !== undefined) {
            organization.legalRepresentativeName =
                dto.legalRepresentativeName || null;
        }
        if (dto.status !== undefined) {
            organization.status = dto.status;
        }
        if (dto.kycStatus !== undefined) {
            organization.kycStatus = dto.kycStatus;
        }
        await this.organizationsRepository.save(organization);
        return this.findById(organization.id);
    }
    async activate(id) {
        return this.update(id, { status: account_status_enum_1.AccountStatus.ACTIVE });
    }
    async suspend(id) {
        return this.update(id, { status: account_status_enum_1.AccountStatus.SUSPENDED });
    }
    async ensureUniqueAffiliationCode(affiliationCode, exceptId) {
        const qb = this.organizationsRepository
            .createQueryBuilder('organization')
            .where('organization.affiliationCode = :affiliationCode', {
            affiliationCode,
        });
        if (exceptId) {
            qb.andWhere('organization.id != :exceptId', { exceptId });
        }
        const existingOrganization = await qb.getOne();
        if (existingOrganization) {
            throw new common_1.ConflictException('Affiliation code already exists');
        }
    }
    async validateOwner(ownerId) {
        const owner = await this.usersService.findById(ownerId);
        if (!owner) {
            throw new common_1.NotFoundException('Organization owner not found');
        }
        if (![user_role_enum_1.UserRole.ORG_OWNER, user_role_enum_1.UserRole.YELY_ADMIN].includes(owner.role)) {
            throw new common_1.BadRequestException('Owner role is not allowed');
        }
    }
    toResponse(organization) {
        return {
            id: organization.id,
            name: organization.name,
            affiliationCode: organization.affiliationCode,
            rccm: organization.rccm,
            legalRepresentativeName: organization.legalRepresentativeName,
            status: organization.status,
            kycStatus: organization.kycStatus,
            owner: {
                id: organization.owner.id,
                firstName: organization.owner.firstName,
                lastName: organization.owner.lastName,
                phone: organization.owner.phone,
                role: organization.owner.role,
                status: organization.owner.status,
            },
            createdAt: organization.createdAt,
            updatedAt: organization.updatedAt,
        };
    }
    async logAudit(action, actorUserId, entityType, entityId, metadata) {
        try {
            await this.auditLogsRepository.save(this.auditLogsRepository.create({
                action,
                actorUserId,
                entityType,
                entityId,
                metadata: metadata ?? null,
                ipAddress: null,
                userAgent: null,
            }));
        }
        catch {
        }
    }
};
exports.OrganizationsService = OrganizationsService;
exports.OrganizationsService = OrganizationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(organization_entity_1.Organization)),
    __param(1, (0, typeorm_1.InjectRepository)(organization_lead_entity_1.OrganizationLead)),
    __param(2, (0, typeorm_1.InjectRepository)(audit_log_entity_1.AuditLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        users_service_1.UsersService])
], OrganizationsService);
//# sourceMappingURL=organizations.service.js.map