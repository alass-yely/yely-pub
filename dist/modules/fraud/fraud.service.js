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
exports.FraudService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const account_status_enum_1 = require("../../common/enums/account-status.enum");
const pagination_util_1 = require("../../common/utils/pagination.util");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const fraud_alert_entity_1 = require("./entities/fraud-alert.entity");
const RULE_MISSING_PUMP_PHOTO = 'MISSING_PUMP_PHOTO';
const RULE_INACTIVE_STATION_USED = 'INACTIVE_STATION_USED';
const RULE_INACTIVE_OPERATOR_USED = 'INACTIVE_OPERATOR_USED';
const RULE_EXTREME_LITERS = 'EXTREME_LITERS';
const RULE_EXTREME_AMOUNT = 'EXTREME_AMOUNT';
const EXTREME_LITERS_THRESHOLD = 200;
const EXTREME_AMOUNT_THRESHOLD = 500000;
let FraudService = class FraudService {
    fraudAlertsRepository;
    transactionsRepository;
    constructor(fraudAlertsRepository, transactionsRepository) {
        this.fraudAlertsRepository = fraudAlertsRepository;
        this.transactionsRepository = transactionsRepository;
    }
    async createFromTransaction(dto) {
        const transaction = await this.getTransactionOrThrow(dto.transactionId);
        const candidates = this.buildCandidates(transaction);
        if (candidates.length === 0) {
            return [];
        }
        const existingAlerts = await this.fraudAlertsRepository.find({
            where: { transactionId: transaction.id },
        });
        const existingRuleCodes = new Set(existingAlerts.map((alert) => alert.ruleCode));
        const newAlerts = candidates
            .filter((candidate) => !existingRuleCodes.has(candidate.ruleCode))
            .map((candidate) => this.fraudAlertsRepository.create({
            transactionId: transaction.id,
            ruleCode: candidate.ruleCode,
            reason: candidate.reason,
            isResolved: false,
            resolvedAt: null,
            resolvedById: null,
        }));
        if (newAlerts.length === 0) {
            return [];
        }
        const savedAlerts = await this.fraudAlertsRepository.save(newAlerts);
        savedAlerts.forEach((alert) => {
            alert.transaction = transaction;
        });
        return savedAlerts.map((alert) => this.toResponse(alert));
    }
    async findAll(query) {
        const qb = this.fraudAlertsRepository
            .createQueryBuilder('alert')
            .leftJoinAndSelect('alert.transaction', 'transaction')
            .leftJoinAndSelect('transaction.station', 'station')
            .leftJoinAndSelect('transaction.cashier', 'cashier')
            .leftJoinAndSelect('transaction.driver', 'driver')
            .orderBy('alert.createdAt', 'DESC');
        if (typeof query.isResolved === 'boolean') {
            qb.andWhere('alert.isResolved = :isResolved', {
                isResolved: query.isResolved,
            });
        }
        if (query.ruleCode?.trim()) {
            qb.andWhere('alert.ruleCode = :ruleCode', {
                ruleCode: query.ruleCode.trim(),
            });
        }
        if (query.transactionId) {
            qb.andWhere('alert.transactionId = :transactionId', {
                transactionId: query.transactionId,
            });
        }
        qb.skip((query.page - 1) * query.limit).take(query.limit);
        const [alerts, totalItems] = await qb.getManyAndCount();
        const data = alerts.map((alert) => this.toResponse(alert));
        return (0, pagination_util_1.toPaginatedResponse)(data, query.page, query.limit, totalItems);
    }
    async findById(id) {
        const alert = await this.fraudAlertsRepository.findOne({
            where: { id },
            relations: {
                transaction: {
                    station: true,
                    cashier: true,
                    driver: true,
                },
            },
        });
        if (!alert) {
            throw new common_1.NotFoundException('Fraud alert not found');
        }
        return this.toResponse(alert);
    }
    async resolveAlert(id, dto) {
        const alert = await this.fraudAlertsRepository.findOne({ where: { id } });
        if (!alert) {
            throw new common_1.NotFoundException('Fraud alert not found');
        }
        if (!alert.isResolved) {
            alert.isResolved = true;
            alert.resolvedAt = new Date();
            alert.resolvedById = dto.resolvedById ?? null;
            await this.fraudAlertsRepository.save(alert);
        }
        else if (dto.resolvedById && !alert.resolvedById) {
            alert.resolvedById = dto.resolvedById;
            await this.fraudAlertsRepository.save(alert);
        }
        return this.findById(id);
    }
    async getTransactionOrThrow(transactionId) {
        const transaction = await this.transactionsRepository.findOne({
            where: { id: transactionId },
            relations: {
                station: true,
                cashier: true,
                driver: true,
            },
        });
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        return transaction;
    }
    buildCandidates(transaction) {
        const candidates = [];
        if (!transaction.pumpPhotoUrl || transaction.pumpPhotoUrl.trim().length === 0) {
            candidates.push({
                ruleCode: RULE_MISSING_PUMP_PHOTO,
                reason: 'Transaction has no valid pump photo',
            });
        }
        if (transaction.station &&
            transaction.station.status !== account_status_enum_1.AccountStatus.ACTIVE) {
            candidates.push({
                ruleCode: RULE_INACTIVE_STATION_USED,
                reason: `Transaction used a non-active station (${transaction.station.status})`,
            });
        }
        if (transaction.cashier &&
            transaction.cashier.status !== account_status_enum_1.AccountStatus.ACTIVE) {
            candidates.push({
                ruleCode: RULE_INACTIVE_OPERATOR_USED,
                reason: `Transaction used a non-active operator (${transaction.cashier.status})`,
            });
        }
        if (this.toNumber(transaction.liters) > EXTREME_LITERS_THRESHOLD) {
            candidates.push({
                ruleCode: RULE_EXTREME_LITERS,
                reason: `Transaction liters exceed threshold ${EXTREME_LITERS_THRESHOLD}`,
            });
        }
        if (this.toNumber(transaction.amount) > EXTREME_AMOUNT_THRESHOLD) {
            candidates.push({
                ruleCode: RULE_EXTREME_AMOUNT,
                reason: `Transaction amount exceeds threshold ${EXTREME_AMOUNT_THRESHOLD}`,
            });
        }
        return candidates;
    }
    toNumber(value) {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : 0;
    }
    toResponse(alert) {
        return {
            id: alert.id,
            ruleCode: alert.ruleCode,
            reason: alert.reason,
            isResolved: alert.isResolved,
            resolvedById: alert.resolvedById,
            resolvedAt: alert.resolvedAt,
            transaction: {
                id: alert.transaction.id,
                reference: alert.transaction.reference,
                liters: alert.transaction.liters,
                amount: alert.transaction.amount,
                fuelType: alert.transaction.fuelType,
                cashbackAmount: alert.transaction.cashbackAmount,
                status: alert.transaction.status,
                confirmedAt: alert.transaction.confirmedAt,
                station: {
                    id: alert.transaction.station.id,
                    name: alert.transaction.station.name,
                    stationCode: alert.transaction.station.stationCode,
                    status: alert.transaction.station.status,
                },
                cashier: {
                    id: alert.transaction.cashier.id,
                    firstName: alert.transaction.cashier.firstName,
                    lastName: alert.transaction.cashier.lastName,
                    phone: alert.transaction.cashier.phone,
                    role: alert.transaction.cashier.role,
                    status: alert.transaction.cashier.status,
                },
                driver: {
                    id: alert.transaction.driver.id,
                    firstName: alert.transaction.driver.firstName,
                    lastName: alert.transaction.driver.lastName,
                    phone: alert.transaction.driver.phone,
                    role: alert.transaction.driver.role,
                    status: alert.transaction.driver.status,
                },
            },
            createdAt: alert.createdAt,
            updatedAt: alert.updatedAt,
        };
    }
};
exports.FraudService = FraudService;
exports.FraudService = FraudService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(fraud_alert_entity_1.FraudAlert)),
    __param(1, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], FraudService);
//# sourceMappingURL=fraud.service.js.map