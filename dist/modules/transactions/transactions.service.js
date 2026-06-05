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
exports.TransactionsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const audit_action_enum_1 = require("../../common/enums/audit-action.enum");
const cashback_source_enum_1 = require("../../common/enums/cashback-source.enum");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const transaction_status_enum_1 = require("../../common/enums/transaction-status.enum");
const pagination_util_1 = require("../../common/utils/pagination.util");
const audit_logs_service_1 = require("../audit-logs/audit-logs.service");
const cashback_entry_entity_1 = require("../cashback/entities/cashback-entry.entity");
const organization_entity_1 = require("../organizations/entities/organization.entity");
const pump_entity_1 = require("../stations/entities/pump.entity");
const station_work_sessions_service_1 = require("../stations/station-work-sessions.service");
const station_entity_1 = require("../stations/entities/station.entity");
const transaction_entity_1 = require("./entities/transaction.entity");
const user_entity_1 = require("../users/entities/user.entity");
const account_status_enum_1 = require("../../common/enums/account-status.enum");
let TransactionsService = class TransactionsService {
    transactionsRepository;
    usersRepository;
    stationsRepository;
    pumpsRepository;
    organizationsRepository;
    auditLogsService;
    stationWorkSessionsService;
    dataSource;
    constructor(transactionsRepository, usersRepository, stationsRepository, pumpsRepository, organizationsRepository, auditLogsService, stationWorkSessionsService, dataSource) {
        this.transactionsRepository = transactionsRepository;
        this.usersRepository = usersRepository;
        this.stationsRepository = stationsRepository;
        this.pumpsRepository = pumpsRepository;
        this.organizationsRepository = organizationsRepository;
        this.auditLogsService = auditLogsService;
        this.stationWorkSessionsService = stationWorkSessionsService;
        this.dataSource = dataSource;
    }
    async create(dto, currentUser) {
        if (![user_role_enum_1.UserRole.CASHIER, user_role_enum_1.UserRole.STATION_MANAGER].includes(currentUser.role)) {
            throw new common_1.ForbiddenException('Operator role is not allowed');
        }
        if (!dto.pumpPhotoUrl || dto.pumpPhotoUrl.trim().length === 0) {
            throw new common_1.BadRequestException('Pump photo is required');
        }
        const driver = await this.resolveDriver(dto);
        const operator = await this.usersRepository.findOne({
            where: { id: currentUser.id },
        });
        if (!operator) {
            throw new common_1.NotFoundException('Operator not found');
        }
        let resolvedStationId = dto.stationId;
        let resolvedPumpId = null;
        let resolvedWorkSessionId = null;
        let resolvedCashierId = operator.id;
        if (currentUser.role === user_role_enum_1.UserRole.CASHIER) {
            const openSession = await this.stationWorkSessionsService.findOpenSessionForCashierOrFail(currentUser.id);
            resolvedStationId = openSession.station.id;
            resolvedPumpId = openSession.pump.id;
            resolvedWorkSessionId = openSession.sessionId;
            resolvedCashierId = currentUser.id;
        }
        else if (!resolvedStationId) {
            throw new common_1.BadRequestException('stationId is required');
        }
        const stationIdForCreation = resolvedStationId;
        const station = await this.stationsRepository.findOne({
            where: { id: stationIdForCreation },
            relations: { brand: true },
        });
        if (!station) {
            throw new common_1.NotFoundException('Station not found');
        }
        if (station.status !== account_status_enum_1.AccountStatus.ACTIVE) {
            throw new common_1.BadRequestException('Station must be active');
        }
        if (!station.brand) {
            throw new common_1.NotFoundException('Station brand not found');
        }
        if (currentUser.role === user_role_enum_1.UserRole.CASHIER && resolvedPumpId) {
            const pump = await this.pumpsRepository.findOne({
                where: {
                    id: resolvedPumpId,
                    stationId: station.id,
                    isActive: true,
                },
            });
            if (!pump) {
                throw new common_1.BadRequestException('Pump must be active');
            }
        }
        let organizationId = null;
        if (dto.organizationId) {
            const organization = await this.organizationsRepository.findOne({
                where: { id: dto.organizationId },
            });
            if (!organization) {
                throw new common_1.NotFoundException('Organization not found');
            }
            if (organization.status !== account_status_enum_1.AccountStatus.ACTIVE) {
                throw new common_1.BadRequestException('Organization must be active');
            }
            organizationId = organization.id;
        }
        const cashbackRatePerLiter = station.brand.cashbackRatePerLiter;
        const liters = this.toFixedString(dto.liters, 3);
        const amount = this.toFixedString(dto.amount, 2);
        const cashbackAmount = this.multiplyDecimalStrings(liters, cashbackRatePerLiter, 2);
        const reference = await this.generateUniqueReference();
        const transaction = this.transactionsRepository.create({
            reference,
            driverId: driver.id,
            cashierId: resolvedCashierId,
            stationId: station.id,
            pumpId: resolvedPumpId,
            workSessionId: resolvedWorkSessionId,
            organizationId,
            fuelType: dto.fuelType,
            liters,
            amount,
            pumpPhotoUrl: dto.pumpPhotoUrl.trim(),
            cashbackRatePerLiter,
            cashbackAmount,
            status: transaction_status_enum_1.TransactionStatus.CONFIRMED,
            confirmedAt: new Date(),
            isFlagged: false,
            cancellationReason: null,
            flagReason: null,
        });
        await this.dataSource.transaction(async (manager) => {
            const transactionsRepository = manager.getRepository(transaction_entity_1.Transaction);
            const cashbackEntriesRepository = manager.getRepository(cashback_entry_entity_1.CashbackEntry);
            const savedTransaction = await transactionsRepository.save(transaction);
            const existingCashbackEntry = await cashbackEntriesRepository.findOne({
                where: { transactionId: savedTransaction.id },
            });
            if (!existingCashbackEntry) {
                try {
                    await cashbackEntriesRepository.save(cashbackEntriesRepository.create({
                        driverId: savedTransaction.driverId,
                        stationId: savedTransaction.stationId,
                        stationBrandId: station.brand.id,
                        transactionId: savedTransaction.id,
                        source: cashback_source_enum_1.CashbackSource.TRANSACTION,
                        liters: savedTransaction.liters,
                        rate: savedTransaction.cashbackRatePerLiter,
                        amount: savedTransaction.cashbackAmount,
                    }));
                }
                catch (error) {
                    if (this.isUniqueViolation(error) &&
                        this.extractConstraintName(error) ===
                            'uq_cashback_entries_transaction_id') {
                        return;
                    }
                    throw error;
                }
            }
        });
        await this.logAudit(audit_action_enum_1.AuditAction.TRANSACTION_CREATED, currentUser.id, 'TRANSACTION', transaction.id, {
            reference: transaction.reference,
            stationId: transaction.stationId,
            driverId: transaction.driverId,
            pumpId: transaction.pumpId,
            workSessionId: transaction.workSessionId,
            cashierId: transaction.cashierId,
            amount: transaction.amount,
            liters: transaction.liters,
        });
        await this.logAudit(audit_action_enum_1.AuditAction.TRANSACTION_CONFIRMED, currentUser.id, 'TRANSACTION', transaction.id, {
            reference: transaction.reference,
            driverId: transaction.driverId,
            stationId: transaction.stationId,
            pumpId: transaction.pumpId,
            workSessionId: transaction.workSessionId,
            cashierId: transaction.cashierId,
            amount: transaction.amount,
            liters: transaction.liters,
            confirmedAt: transaction.confirmedAt?.toISOString() ?? null,
        });
        return this.findById(transaction.id);
    }
    async resolveDriver(dto) {
        if (!dto.driverId && !dto.driverQrCodeToken) {
            throw new common_1.BadRequestException('Either driverId or driverQrCodeToken is required');
        }
        let driverById = null;
        if (dto.driverId) {
            driverById = await this.usersRepository.findOne({ where: { id: dto.driverId } });
            if (!driverById) {
                throw new common_1.NotFoundException('Driver not found');
            }
            if (driverById.role !== user_role_enum_1.UserRole.DRIVER) {
                throw new common_1.BadRequestException('Provided driverId is not a driver');
            }
            if (driverById.status !== account_status_enum_1.AccountStatus.ACTIVE) {
                throw new common_1.BadRequestException('Driver must be active');
            }
        }
        let driverByQr = null;
        if (dto.driverQrCodeToken) {
            const token = dto.driverQrCodeToken.trim();
            if (token.length === 0) {
                throw new common_1.BadRequestException('driverQrCodeToken must not be empty');
            }
            driverByQr = await this.usersRepository.findOne({
                where: {
                    qrCodeToken: token,
                    role: user_role_enum_1.UserRole.DRIVER,
                },
            });
            if (!driverByQr) {
                throw new common_1.NotFoundException('Driver not found for QR token');
            }
            if (driverByQr.status !== account_status_enum_1.AccountStatus.ACTIVE) {
                throw new common_1.BadRequestException('Driver must be active');
            }
        }
        if (driverById && driverByQr && driverById.id !== driverByQr.id) {
            throw new common_1.BadRequestException('driverId and driverQrCodeToken do not match');
        }
        const resolved = driverById ?? driverByQr;
        if (!resolved) {
            throw new common_1.BadRequestException('Either driverId or driverQrCodeToken is required');
        }
        return resolved;
    }
    async findAll(query) {
        const qb = this.transactionsRepository
            .createQueryBuilder('transaction')
            .leftJoinAndSelect('transaction.driver', 'driver')
            .leftJoinAndSelect('transaction.cashier', 'cashier')
            .leftJoinAndSelect('transaction.pump', 'pump')
            .leftJoinAndSelect('transaction.workSession', 'workSession')
            .leftJoinAndSelect('transaction.station', 'station')
            .leftJoinAndSelect('station.brand', 'brand')
            .leftJoinAndSelect('transaction.organization', 'organization')
            .orderBy('transaction.confirmedAt', 'DESC')
            .addOrderBy('transaction.createdAt', 'DESC');
        if (query.status) {
            qb.andWhere('transaction.status = :status', { status: query.status });
        }
        if (query.stationId) {
            qb.andWhere('transaction.stationId = :stationId', {
                stationId: query.stationId,
            });
        }
        if (query.driverId) {
            qb.andWhere('transaction.driverId = :driverId', {
                driverId: query.driverId,
            });
        }
        if (query.cashierId) {
            qb.andWhere('transaction.cashierId = :cashierId', {
                cashierId: query.cashierId,
            });
        }
        if (query.organizationId) {
            qb.andWhere('transaction.organizationId = :organizationId', {
                organizationId: query.organizationId,
            });
        }
        if (query.dateFrom) {
            qb.andWhere('COALESCE(transaction.confirmedAt, transaction.createdAt) >= :dateFrom', { dateFrom: this.startOfDay(query.dateFrom) });
        }
        if (query.dateTo) {
            qb.andWhere('COALESCE(transaction.confirmedAt, transaction.createdAt) <= :dateTo', { dateTo: this.endOfDay(query.dateTo) });
        }
        qb.skip((query.page - 1) * query.limit).take(query.limit);
        const [transactions, totalItems] = await qb.getManyAndCount();
        const data = transactions.map((transaction) => this.toResponse(transaction));
        return (0, pagination_util_1.toPaginatedResponse)(data, query.page, query.limit, totalItems);
    }
    startOfDay(value) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            throw new common_1.BadRequestException('Invalid dateFrom value');
        }
        date.setHours(0, 0, 0, 0);
        return date;
    }
    endOfDay(value) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            throw new common_1.BadRequestException('Invalid dateTo value');
        }
        date.setHours(23, 59, 59, 999);
        return date;
    }
    async findById(id) {
        const transaction = await this.transactionsRepository.findOne({
            where: { id },
            relations: {
                driver: true,
                cashier: true,
                pump: true,
                workSession: true,
                station: { brand: true },
                organization: true,
            },
        });
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        return this.toResponse(transaction);
    }
    async generateUniqueReference() {
        for (let i = 0; i < 5; i += 1) {
            const candidate = `TRX-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
            const exists = await this.transactionsRepository.findOne({
                where: { reference: candidate },
            });
            if (!exists) {
                return candidate;
            }
        }
        throw new common_1.BadRequestException('Unable to generate unique transaction reference');
    }
    toFixedString(value, scale) {
        return value.toFixed(scale);
    }
    decimalToScaledInt(value, scale) {
        const normalized = value.trim();
        const negative = normalized.startsWith('-');
        const unsigned = negative ? normalized.slice(1) : normalized;
        const [intPartRaw, fracPartRaw = ''] = unsigned.split('.');
        const intPart = intPartRaw || '0';
        const fracPart = (fracPartRaw + '0'.repeat(scale)).slice(0, scale);
        const combined = `${intPart}${fracPart}`.replace(/^0+(?=\d)/, '');
        const asBigInt = BigInt(combined || '0');
        return negative ? -asBigInt : asBigInt;
    }
    scaledIntToDecimal(value, scale) {
        const negative = value < 0n;
        const absolute = negative ? -value : value;
        const factor = 10n ** BigInt(scale);
        const integerPart = absolute / factor;
        const fractionPart = (absolute % factor).toString().padStart(scale, '0');
        const rendered = `${integerPart.toString()}.${fractionPart}`;
        return negative ? `-${rendered}` : rendered;
    }
    divideAndRoundHalfUp(value, divisor, remainderScaleDrop) {
        const quotient = value / divisor;
        const remainder = value % divisor;
        const threshold = 5n * 10n ** BigInt(remainderScaleDrop - 1);
        const shouldRoundUp = remainder >= threshold;
        return shouldRoundUp ? quotient + 1n : quotient;
    }
    multiplyDecimalStrings(a, b, resultScale) {
        const aScale = a.includes('.') ? a.split('.')[1].length : 0;
        const bScale = b.includes('.') ? b.split('.')[1].length : 0;
        const totalScale = aScale + bScale;
        const aInt = this.decimalToScaledInt(a, aScale);
        const bInt = this.decimalToScaledInt(b, bScale);
        const product = aInt * bInt;
        if (totalScale === resultScale) {
            return this.scaledIntToDecimal(product, resultScale);
        }
        if (totalScale > resultScale) {
            const diff = totalScale - resultScale;
            const divisor = 10n ** BigInt(diff);
            const rounded = this.divideAndRoundHalfUp(product, divisor, diff);
            return this.scaledIntToDecimal(rounded, resultScale);
        }
        const multiplier = 10n ** BigInt(resultScale - totalScale);
        return this.scaledIntToDecimal(product * multiplier, resultScale);
    }
    toResponse(transaction) {
        return {
            id: transaction.id,
            reference: transaction.reference,
            liters: transaction.liters,
            amount: transaction.amount,
            fuelType: transaction.fuelType,
            pumpPhotoUrl: transaction.pumpPhotoUrl,
            cashbackRatePerLiter: transaction.cashbackRatePerLiter,
            cashbackAmount: transaction.cashbackAmount,
            status: transaction.status,
            confirmedAt: transaction.confirmedAt,
            driver: {
                id: transaction.driver.id,
                firstName: transaction.driver.firstName,
                lastName: transaction.driver.lastName,
                phone: transaction.driver.phone,
                role: transaction.driver.role,
                status: transaction.driver.status,
            },
            cashier: {
                id: transaction.cashier.id,
                firstName: transaction.cashier.firstName,
                lastName: transaction.cashier.lastName,
                phone: transaction.cashier.phone,
                role: transaction.cashier.role,
                status: transaction.cashier.status,
            },
            pump: transaction.pump
                ? {
                    id: transaction.pump.id,
                    label: transaction.pump.label,
                    pumpCode: transaction.pump.pumpCode,
                    fuelType: transaction.pump.fuelType,
                }
                : null,
            workSession: transaction.workSession
                ? {
                    id: transaction.workSession.id,
                    status: transaction.workSession.status,
                    openedAt: transaction.workSession.openedAt,
                }
                : null,
            station: {
                id: transaction.station.id,
                name: transaction.station.name,
                stationCode: transaction.station.stationCode,
                status: transaction.station.status,
                brand: {
                    id: transaction.station.brand.id,
                    name: transaction.station.brand.name,
                    code: transaction.station.brand.code,
                    cashbackRatePerLiter: transaction.station.brand.cashbackRatePerLiter,
                    isActive: transaction.station.brand.isActive,
                },
            },
            organization: transaction.organization
                ? {
                    id: transaction.organization.id,
                    name: transaction.organization.name,
                    affiliationCode: transaction.organization.affiliationCode,
                    status: transaction.organization.status,
                }
                : null,
            createdAt: transaction.createdAt,
            updatedAt: transaction.updatedAt,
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
    isUniqueViolation(error) {
        return (error instanceof typeorm_2.QueryFailedError &&
            error
                .driverError?.code === '23505');
    }
    extractConstraintName(error) {
        if (!(error instanceof typeorm_2.QueryFailedError)) {
            return undefined;
        }
        return error
            .driverError?.constraint;
    }
};
exports.TransactionsService = TransactionsService;
exports.TransactionsService = TransactionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(station_entity_1.Station)),
    __param(3, (0, typeorm_1.InjectRepository)(pump_entity_1.Pump)),
    __param(4, (0, typeorm_1.InjectRepository)(organization_entity_1.Organization)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        audit_logs_service_1.AuditLogsService,
        station_work_sessions_service_1.StationWorkSessionsService,
        typeorm_2.DataSource])
], TransactionsService);
//# sourceMappingURL=transactions.service.js.map