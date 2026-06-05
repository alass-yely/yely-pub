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
exports.StationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const account_status_enum_1 = require("../../common/enums/account-status.enum");
const audit_action_enum_1 = require("../../common/enums/audit-action.enum");
const transaction_status_enum_1 = require("../../common/enums/transaction-status.enum");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const pagination_util_1 = require("../../common/utils/pagination.util");
const audit_log_entity_1 = require("../audit-logs/entities/audit-log.entity");
const station_brand_entity_1 = require("../station-brands/entities/station-brand.entity");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const users_service_1 = require("../users/users.service");
const station_entity_1 = require("./entities/station.entity");
let StationsService = class StationsService {
    stationsRepository;
    stationBrandsRepository;
    transactionsRepository;
    auditLogsRepository;
    usersService;
    constructor(stationsRepository, stationBrandsRepository, transactionsRepository, auditLogsRepository, usersService) {
        this.stationsRepository = stationsRepository;
        this.stationBrandsRepository = stationBrandsRepository;
        this.transactionsRepository = transactionsRepository;
        this.auditLogsRepository = auditLogsRepository;
        this.usersService = usersService;
    }
    async findAll(query) {
        const qb = this.stationsRepository
            .createQueryBuilder('station')
            .leftJoinAndSelect('station.brand', 'brand')
            .leftJoinAndSelect('station.owner', 'owner')
            .orderBy('station.name', 'ASC');
        if (query.q?.trim()) {
            qb.andWhere('(station.name ILIKE :q OR station.stationCode ILIKE :q OR brand.name ILIKE :q)', { q: `%${query.q.trim()}%` });
        }
        if (query.status?.trim()) {
            qb.andWhere('station.status = :status', {
                status: query.status.trim().toUpperCase(),
            });
        }
        qb.skip((query.page - 1) * query.limit).take(query.limit);
        const [stations, totalItems] = await qb.getManyAndCount();
        const data = stations.map((station) => this.toResponse(station));
        return (0, pagination_util_1.toPaginatedResponse)(data, query.page, query.limit, totalItems);
    }
    async createMyStation(ownerId, dto) {
        await this.validateBrand(dto.brandId);
        const station = this.stationsRepository.create({
            name: dto.name,
            stationCode: await this.generateUniqueStationCode(),
            brandId: dto.brandId,
            ownerId,
            address: dto.address?.trim() || null,
            status: account_status_enum_1.AccountStatus.ACTIVE,
        });
        const savedStation = await this.stationsRepository.save(station);
        await this.logAudit(audit_action_enum_1.AuditAction.STATION_CREATED, ownerId, 'STATION', savedStation.id, {
            ownerId: savedStation.ownerId,
            brandId: savedStation.brandId,
            stationCode: savedStation.stationCode,
        });
        return this.findById(savedStation.id);
    }
    async findMyStations(ownerId, query) {
        const qb = this.stationsRepository
            .createQueryBuilder('station')
            .leftJoinAndSelect('station.brand', 'brand')
            .leftJoinAndSelect('station.owner', 'owner')
            .where('station.ownerId = :ownerId', { ownerId })
            .orderBy('station.createdAt', 'DESC')
            .skip((query.page - 1) * query.limit)
            .take(query.limit);
        const [stations, totalItems] = await qb.getManyAndCount();
        const data = stations.map((station) => this.toResponse(station));
        return (0, pagination_util_1.toPaginatedResponse)(data, query.page, query.limit, totalItems);
    }
    async findMyStationById(ownerId, stationId) {
        const station = await this.stationsRepository.findOne({
            where: { id: stationId, ownerId },
            relations: { brand: true, owner: true },
        });
        if (!station) {
            throw new common_1.NotFoundException('Station not found');
        }
        return this.toResponse(station);
    }
    async updateMyStation(ownerId, stationId, dto) {
        const station = await this.stationsRepository.findOne({
            where: { id: stationId, ownerId },
        });
        if (!station) {
            throw new common_1.NotFoundException('Station not found');
        }
        if (dto.brandId && dto.brandId !== station.brandId) {
            await this.validateBrand(dto.brandId);
            station.brandId = dto.brandId;
        }
        if (dto.name !== undefined) {
            station.name = dto.name;
        }
        if (dto.address !== undefined) {
            station.address = dto.address || null;
        }
        const savedStation = await this.stationsRepository.save(station);
        return this.findMyStationById(ownerId, savedStation.id);
    }
    async findAllAdminStations(query) {
        const qb = this.stationsRepository
            .createQueryBuilder('station')
            .leftJoinAndSelect('station.brand', 'brand')
            .leftJoinAndSelect('station.owner', 'owner')
            .orderBy('station.createdAt', 'DESC');
        if (query.status) {
            qb.andWhere('station.status = :status', { status: query.status });
        }
        if (query.brandId) {
            qb.andWhere('station.brandId = :brandId', { brandId: query.brandId });
        }
        if (query.ownerId) {
            qb.andWhere('station.ownerId = :ownerId', { ownerId: query.ownerId });
        }
        if (query.search?.trim()) {
            const search = `%${query.search.trim()}%`;
            qb.andWhere('(station.name ILIKE :search OR station.stationCode ILIKE :search OR station.address ILIKE :search OR brand.name ILIKE :search OR owner.firstName ILIKE :search OR owner.lastName ILIKE :search OR owner.phone ILIKE :search)', { search });
        }
        qb.skip((query.page - 1) * query.limit).take(query.limit);
        const [stations, totalItems] = await qb.getManyAndCount();
        const data = stations.map((station) => this.toResponse(station));
        return (0, pagination_util_1.toPaginatedResponse)(data, query.page, query.limit, totalItems);
    }
    async updateStationStatusByAdmin(stationId, dto) {
        const station = await this.stationsRepository.findOne({
            where: { id: stationId },
        });
        if (!station) {
            throw new common_1.NotFoundException('Station not found');
        }
        station.status = dto.status;
        const savedStation = await this.stationsRepository.save(station);
        return this.findById(savedStation.id);
    }
    async findById(id) {
        const station = await this.stationsRepository.findOne({
            where: { id },
            relations: { brand: true, owner: true },
        });
        if (!station) {
            throw new common_1.NotFoundException('Station not found');
        }
        return this.toResponse(station);
    }
    async create(dto) {
        await this.ensureUniqueStationCode(dto.stationCode);
        await this.validateBrand(dto.brandId);
        await this.validateOwner(dto.ownerId);
        const station = this.stationsRepository.create({
            name: dto.name,
            stationCode: dto.stationCode,
            brandId: dto.brandId,
            ownerId: dto.ownerId,
            rccm: dto.rccm ?? null,
            managerName: dto.managerName ?? null,
            address: dto.address ?? null,
        });
        await this.stationsRepository.save(station);
        await this.logAudit(audit_action_enum_1.AuditAction.STATION_CREATED, null, 'STATION', station.id, {
            ownerId: station.ownerId,
            brandId: station.brandId,
            stationCode: station.stationCode,
        });
        return this.findById(station.id);
    }
    async update(id, dto) {
        const station = await this.stationsRepository.findOne({ where: { id } });
        if (!station) {
            throw new common_1.NotFoundException('Station not found');
        }
        if (dto.stationCode && dto.stationCode !== station.stationCode) {
            await this.ensureUniqueStationCode(dto.stationCode, id);
            station.stationCode = dto.stationCode;
        }
        if (dto.brandId && dto.brandId !== station.brandId) {
            await this.validateBrand(dto.brandId);
            station.brandId = dto.brandId;
        }
        if (dto.ownerId && dto.ownerId !== station.ownerId) {
            await this.validateOwner(dto.ownerId);
            station.ownerId = dto.ownerId;
        }
        if (dto.name !== undefined) {
            station.name = dto.name;
        }
        if (dto.rccm !== undefined) {
            station.rccm = dto.rccm || null;
        }
        if (dto.managerName !== undefined) {
            station.managerName = dto.managerName || null;
        }
        if (dto.address !== undefined) {
            station.address = dto.address || null;
        }
        if (dto.status !== undefined) {
            station.status = dto.status;
        }
        if (dto.kycStatus !== undefined) {
            station.kycStatus = dto.kycStatus;
        }
        await this.stationsRepository.save(station);
        return this.findById(station.id);
    }
    async activate(id) {
        return this.update(id, { status: account_status_enum_1.AccountStatus.ACTIVE });
    }
    async suspend(id) {
        return this.update(id, { status: account_status_enum_1.AccountStatus.SUSPENDED });
    }
    async getDashboard(stationId) {
        const station = await this.getStationWithBrandOrThrow(stationId);
        const now = new Date();
        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(startOfDay);
        endOfDay.setDate(endOfDay.getDate() + 1);
        const todayRaw = await this.transactionsRepository
            .createQueryBuilder('transaction')
            .select('COUNT(transaction.id)', 'transactionCount')
            .addSelect('COALESCE(SUM(transaction.liters), 0)', 'totalLiters')
            .addSelect('COALESCE(SUM(transaction.amount), 0)', 'totalAmount')
            .addSelect('COALESCE(SUM(transaction.cashbackAmount), 0)', 'totalCashbackAmount')
            .where('transaction.stationId = :stationId', { stationId })
            .andWhere('transaction.status = :status', {
            status: transaction_status_enum_1.TransactionStatus.CONFIRMED,
        })
            .andWhere('transaction.confirmedAt >= :startOfDay', { startOfDay })
            .andWhere('transaction.confirmedAt < :endOfDay', { endOfDay })
            .getRawOne();
        const overallRaw = await this.transactionsRepository
            .createQueryBuilder('transaction')
            .select('COUNT(transaction.id)', 'transactionCount')
            .addSelect('COALESCE(SUM(transaction.liters), 0)', 'totalLiters')
            .addSelect('COALESCE(SUM(transaction.amount), 0)', 'totalAmount')
            .addSelect('COALESCE(SUM(transaction.cashbackAmount), 0)', 'totalCashbackAmount')
            .where('transaction.stationId = :stationId', { stationId })
            .andWhere('transaction.status = :status', {
            status: transaction_status_enum_1.TransactionStatus.CONFIRMED,
        })
            .getRawOne();
        const recentTransactions = await this.findConfirmedTransactions(stationId, {
            limit: 10,
        });
        return {
            station: {
                id: station.id,
                name: station.name,
                stationCode: station.stationCode,
                status: station.status,
                brand: {
                    id: station.brand.id,
                    name: station.brand.name,
                    code: station.brand.code,
                    cashbackRatePerLiter: station.brand.cashbackRatePerLiter,
                    isActive: station.brand.isActive,
                },
            },
            today: this.toDashboardTotals(todayRaw),
            overall: this.toDashboardTotals(overallRaw),
            recentTransactions: recentTransactions.map((transaction) => this.toStationDashboardTransactionResponse(transaction)),
        };
    }
    async getTodayTransactions(stationId) {
        await this.getStationWithBrandOrThrow(stationId);
        const now = new Date();
        const startOfDay = new Date(now);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(startOfDay);
        endOfDay.setDate(endOfDay.getDate() + 1);
        const transactions = await this.findConfirmedTransactions(stationId, {
            startDate: startOfDay,
            endDate: endOfDay,
        });
        return transactions.map((transaction) => this.toStationDashboardTransactionResponse(transaction));
    }
    async getTransactions(stationId) {
        await this.getStationWithBrandOrThrow(stationId);
        const transactions = await this.findConfirmedTransactions(stationId);
        return transactions.map((transaction) => this.toStationDashboardTransactionResponse(transaction));
    }
    async ensureUniqueStationCode(stationCode, exceptId) {
        const qb = this.stationsRepository
            .createQueryBuilder('station')
            .where('station.stationCode = :stationCode', { stationCode });
        if (exceptId) {
            qb.andWhere('station.id != :exceptId', { exceptId });
        }
        const existingStation = await qb.getOne();
        if (existingStation) {
            throw new common_1.ConflictException('Station code already exists');
        }
    }
    async generateUniqueStationCode() {
        const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        for (let i = 0; i < 5; i += 1) {
            let suffix = '';
            for (let j = 0; j < 6; j += 1) {
                suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
            }
            const candidate = `ST-${suffix}`;
            const existing = await this.stationsRepository.findOne({
                where: { stationCode: candidate },
            });
            if (!existing) {
                return candidate;
            }
        }
        throw new common_1.InternalServerErrorException('Unable to generate station code. Please retry.');
    }
    async validateBrand(brandId) {
        const brand = await this.stationBrandsRepository.findOne({
            where: { id: brandId },
        });
        if (!brand) {
            throw new common_1.NotFoundException('Station brand not found');
        }
    }
    async validateOwner(ownerId) {
        const owner = await this.usersService.findById(ownerId);
        if (!owner) {
            throw new common_1.NotFoundException('Station owner not found');
        }
        if (![user_role_enum_1.UserRole.STATION_OWNER, user_role_enum_1.UserRole.YELY_ADMIN].includes(owner.role)) {
            throw new common_1.BadRequestException('Owner role is not allowed');
        }
    }
    toResponse(station) {
        return {
            id: station.id,
            name: station.name,
            stationCode: station.stationCode,
            ownerId: station.ownerId,
            rccm: station.rccm,
            managerName: station.managerName,
            address: station.address,
            status: station.status,
            kycStatus: station.kycStatus,
            brand: {
                id: station.brand.id,
                name: station.brand.name,
                code: station.brand.code,
                cashbackRatePerLiter: station.brand.cashbackRatePerLiter,
                isActive: station.brand.isActive,
            },
            owner: {
                id: station.owner.id,
                firstName: station.owner.firstName,
                lastName: station.owner.lastName,
                phone: station.owner.phone,
                role: station.owner.role,
                status: station.owner.status,
            },
            createdAt: station.createdAt,
            updatedAt: station.updatedAt,
        };
    }
    async getStationWithBrandOrThrow(stationId) {
        const station = await this.stationsRepository.findOne({
            where: { id: stationId },
            relations: { brand: true },
        });
        if (!station) {
            throw new common_1.NotFoundException('Station not found');
        }
        return station;
    }
    async findConfirmedTransactions(stationId, options) {
        const qb = this.transactionsRepository
            .createQueryBuilder('transaction')
            .leftJoinAndSelect('transaction.driver', 'driver')
            .leftJoinAndSelect('transaction.cashier', 'cashier')
            .where('transaction.stationId = :stationId', { stationId })
            .andWhere('transaction.status = :status', {
            status: transaction_status_enum_1.TransactionStatus.CONFIRMED,
        })
            .orderBy('transaction.confirmedAt', 'DESC')
            .addOrderBy('transaction.createdAt', 'DESC');
        if (options?.startDate) {
            qb.andWhere('transaction.confirmedAt >= :startDate', {
                startDate: options.startDate,
            });
        }
        if (options?.endDate) {
            qb.andWhere('transaction.confirmedAt < :endDate', { endDate: options.endDate });
        }
        if (options?.limit) {
            qb.take(options.limit);
        }
        return qb.getMany();
    }
    toStationDashboardTransactionResponse(transaction) {
        return {
            id: transaction.id,
            reference: transaction.reference,
            liters: transaction.liters,
            amount: transaction.amount,
            fuelType: transaction.fuelType,
            cashbackAmount: transaction.cashbackAmount,
            status: transaction.status,
            confirmedAt: transaction.confirmedAt,
            driver: {
                id: transaction.driver.id,
                firstName: transaction.driver.firstName,
                lastName: transaction.driver.lastName,
                phone: transaction.driver.phone,
            },
            cashier: {
                id: transaction.cashier.id,
                firstName: transaction.cashier.firstName,
                lastName: transaction.cashier.lastName,
                phone: transaction.cashier.phone,
                role: transaction.cashier.role,
            },
        };
    }
    toDashboardTotals(raw) {
        return {
            transactionCount: this.toCount(raw?.transactionCount),
            totalLiters: this.toDecimal(raw?.totalLiters),
            totalAmount: this.toDecimal(raw?.totalAmount),
            totalCashbackAmount: this.toDecimal(raw?.totalCashbackAmount),
        };
    }
    toCount(value) {
        if (!value) {
            return 0;
        }
        return Number(value);
    }
    toDecimal(value) {
        return value ?? '0';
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
exports.StationsService = StationsService;
exports.StationsService = StationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(station_entity_1.Station)),
    __param(1, (0, typeorm_1.InjectRepository)(station_brand_entity_1.StationBrand)),
    __param(2, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __param(3, (0, typeorm_1.InjectRepository)(audit_log_entity_1.AuditLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        users_service_1.UsersService])
], StationsService);
//# sourceMappingURL=stations.service.js.map