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
exports.CashbackService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const cashback_source_enum_1 = require("../../common/enums/cashback-source.enum");
const transaction_status_enum_1 = require("../../common/enums/transaction-status.enum");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const pagination_util_1 = require("../../common/utils/pagination.util");
const station_brand_entity_1 = require("../station-brands/entities/station-brand.entity");
const station_entity_1 = require("../stations/entities/station.entity");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const user_entity_1 = require("../users/entities/user.entity");
const cashback_entry_entity_1 = require("./entities/cashback-entry.entity");
let CashbackService = class CashbackService {
    cashbackEntriesRepository;
    transactionsRepository;
    stationBrandsRepository;
    stationsRepository;
    usersRepository;
    constructor(cashbackEntriesRepository, transactionsRepository, stationBrandsRepository, stationsRepository, usersRepository) {
        this.cashbackEntriesRepository = cashbackEntriesRepository;
        this.transactionsRepository = transactionsRepository;
        this.stationBrandsRepository = stationBrandsRepository;
        this.stationsRepository = stationsRepository;
        this.usersRepository = usersRepository;
    }
    async createFromTransaction(dto) {
        const transaction = await this.transactionsRepository.findOne({
            where: { id: dto.transactionId },
            relations: {
                driver: true,
                station: { brand: true },
            },
        });
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        if (transaction.status !== transaction_status_enum_1.TransactionStatus.CONFIRMED) {
            throw new common_1.BadRequestException('Transaction is not eligible for cashback ledger creation');
        }
        if (!transaction.driverId) {
            throw new common_1.BadRequestException('Transaction driver is required for cashback ledger creation');
        }
        if (!transaction.stationId) {
            throw new common_1.BadRequestException('Transaction station is required for cashback ledger creation');
        }
        if (!transaction.cashbackRatePerLiter) {
            throw new common_1.BadRequestException('Transaction cashback rate is required for cashback ledger creation');
        }
        if (!transaction.cashbackAmount) {
            throw new common_1.BadRequestException('Transaction cashback amount is required for cashback ledger creation');
        }
        if (!transaction.station || !transaction.station.brand) {
            throw new common_1.NotFoundException('Station brand not found');
        }
        const alreadyExists = await this.cashbackEntriesRepository.findOne({
            where: { transactionId: transaction.id },
        });
        if (alreadyExists) {
            throw new common_1.ConflictException('Cashback ledger entry already exists for this transaction');
        }
        const cashbackEntry = this.cashbackEntriesRepository.create({
            driverId: transaction.driverId,
            stationId: transaction.stationId,
            stationBrandId: transaction.station.brand.id,
            transactionId: transaction.id,
            source: cashback_source_enum_1.CashbackSource.TRANSACTION,
            liters: transaction.liters,
            rate: transaction.cashbackRatePerLiter,
            amount: transaction.cashbackAmount,
        });
        await this.cashbackEntriesRepository.save(cashbackEntry);
        return this.findById(cashbackEntry.id);
    }
    async findAll(query) {
        const qb = this.cashbackEntriesRepository
            .createQueryBuilder('entry')
            .leftJoinAndSelect('entry.driver', 'driver')
            .leftJoinAndSelect('entry.station', 'station')
            .leftJoinAndSelect('entry.stationBrand', 'stationBrand')
            .orderBy('entry.createdAt', 'DESC');
        if (query.driverId) {
            qb.andWhere('entry.driverId = :driverId', { driverId: query.driverId });
        }
        if (query.stationId) {
            qb.andWhere('entry.stationId = :stationId', {
                stationId: query.stationId,
            });
        }
        if (query.stationBrandId) {
            qb.andWhere('entry.stationBrandId = :stationBrandId', {
                stationBrandId: query.stationBrandId,
            });
        }
        if (query.transactionId) {
            qb.andWhere('entry.transactionId = :transactionId', {
                transactionId: query.transactionId,
            });
        }
        qb.skip((query.page - 1) * query.limit).take(query.limit);
        const [entries, totalItems] = await qb.getManyAndCount();
        const data = entries.map((entry) => this.toEntryResponse(entry));
        return (0, pagination_util_1.toPaginatedResponse)(data, query.page, query.limit, totalItems);
    }
    async findById(id) {
        const entry = await this.cashbackEntriesRepository.findOne({
            where: { id },
            relations: {
                driver: true,
                station: true,
                stationBrand: true,
            },
        });
        if (!entry) {
            throw new common_1.NotFoundException('Cashback entry not found');
        }
        return this.toEntryResponse(entry);
    }
    async getDriverSummary(driverId) {
        const driver = await this.usersRepository.findOne({
            where: { id: driverId },
        });
        if (!driver) {
            throw new common_1.NotFoundException('Driver not found');
        }
        if (driver.role !== user_role_enum_1.UserRole.DRIVER) {
            throw new common_1.BadRequestException('Provided driverId is not a driver');
        }
        const totals = await this.cashbackEntriesRepository
            .createQueryBuilder('entry')
            .select('COALESCE(SUM(entry.amount), 0)', 'totalCashbackAmount')
            .addSelect('COALESCE(SUM(entry.liters), 0)', 'totalLiters')
            .addSelect('COUNT(entry.id)', 'entryCount')
            .where('entry.driverId = :driverId', { driverId })
            .getRawOne();
        const byBrand = await this.cashbackEntriesRepository
            .createQueryBuilder('entry')
            .innerJoin('entry.stationBrand', 'stationBrand')
            .select('entry.stationBrandId', 'stationBrandId')
            .addSelect('stationBrand.name', 'stationBrandName')
            .addSelect('stationBrand.code', 'stationBrandCode')
            .addSelect('COALESCE(SUM(entry.amount), 0)', 'totalCashbackAmount')
            .addSelect('COALESCE(SUM(entry.liters), 0)', 'totalLiters')
            .addSelect('COUNT(entry.id)', 'entryCount')
            .where('entry.driverId = :driverId', { driverId })
            .groupBy('entry.stationBrandId')
            .addGroupBy('stationBrand.name')
            .addGroupBy('stationBrand.code')
            .orderBy('stationBrand.name', 'ASC')
            .getRawMany();
        return {
            driverId,
            totalCashbackAmount: this.normalizeDecimal(totals?.totalCashbackAmount),
            totalLiters: this.normalizeDecimal(totals?.totalLiters),
            entryCount: this.normalizeCount(totals?.entryCount),
            byBrand: byBrand.map((brandRow) => ({
                stationBrandId: brandRow.stationBrandId,
                stationBrandName: brandRow.stationBrandName,
                stationBrandCode: brandRow.stationBrandCode,
                totalCashbackAmount: this.normalizeDecimal(brandRow.totalCashbackAmount),
                totalLiters: this.normalizeDecimal(brandRow.totalLiters),
                entryCount: this.normalizeCount(brandRow.entryCount),
            })),
        };
    }
    async getBrandSummary(stationBrandId) {
        const stationBrand = await this.stationBrandsRepository.findOne({
            where: { id: stationBrandId },
        });
        if (!stationBrand) {
            throw new common_1.NotFoundException('Station brand not found');
        }
        const totals = await this.cashbackEntriesRepository
            .createQueryBuilder('entry')
            .select('COALESCE(SUM(entry.amount), 0)', 'totalCashbackAmount')
            .addSelect('COALESCE(SUM(entry.liters), 0)', 'totalLiters')
            .addSelect('COUNT(entry.id)', 'entryCount')
            .where('entry.stationBrandId = :stationBrandId', { stationBrandId })
            .getRawOne();
        return {
            stationBrandId: stationBrand.id,
            stationBrandName: stationBrand.name,
            stationBrandCode: stationBrand.code,
            totalCashbackAmount: this.normalizeDecimal(totals?.totalCashbackAmount),
            totalLiters: this.normalizeDecimal(totals?.totalLiters),
            entryCount: this.normalizeCount(totals?.entryCount),
        };
    }
    async getStationSummary(stationId) {
        const station = await this.stationsRepository.findOne({
            where: { id: stationId },
        });
        if (!station) {
            throw new common_1.NotFoundException('Station not found');
        }
        const totals = await this.cashbackEntriesRepository
            .createQueryBuilder('entry')
            .select('COALESCE(SUM(entry.amount), 0)', 'totalCashbackAmount')
            .addSelect('COALESCE(SUM(entry.liters), 0)', 'totalLiters')
            .addSelect('COUNT(entry.id)', 'entryCount')
            .where('entry.stationId = :stationId', { stationId })
            .getRawOne();
        return {
            stationId: station.id,
            stationName: station.name,
            stationCode: station.stationCode,
            totalCashbackAmount: this.normalizeDecimal(totals?.totalCashbackAmount),
            totalLiters: this.normalizeDecimal(totals?.totalLiters),
            entryCount: this.normalizeCount(totals?.entryCount),
        };
    }
    normalizeDecimal(value) {
        return value ?? '0';
    }
    normalizeCount(value) {
        if (!value) {
            return 0;
        }
        return Number(value);
    }
    toEntryResponse(entry) {
        return {
            id: entry.id,
            source: entry.source,
            liters: entry.liters,
            rate: entry.rate,
            amount: entry.amount,
            transactionId: entry.transactionId,
            driver: {
                id: entry.driver.id,
                firstName: entry.driver.firstName,
                lastName: entry.driver.lastName,
                phone: entry.driver.phone,
                role: entry.driver.role,
                status: entry.driver.status,
            },
            station: {
                id: entry.station.id,
                name: entry.station.name,
                stationCode: entry.station.stationCode,
                status: entry.station.status,
            },
            stationBrand: {
                id: entry.stationBrand.id,
                name: entry.stationBrand.name,
                code: entry.stationBrand.code,
                cashbackRatePerLiter: entry.stationBrand.cashbackRatePerLiter,
                isActive: entry.stationBrand.isActive,
            },
            createdAt: entry.createdAt,
            updatedAt: entry.updatedAt,
        };
    }
};
exports.CashbackService = CashbackService;
exports.CashbackService = CashbackService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(cashback_entry_entity_1.CashbackEntry)),
    __param(1, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __param(2, (0, typeorm_1.InjectRepository)(station_brand_entity_1.StationBrand)),
    __param(3, (0, typeorm_1.InjectRepository)(station_entity_1.Station)),
    __param(4, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], CashbackService);
//# sourceMappingURL=cashback.service.js.map