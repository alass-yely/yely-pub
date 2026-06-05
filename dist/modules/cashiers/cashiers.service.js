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
exports.CashiersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const pagination_util_1 = require("../../common/utils/pagination.util");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const typeorm_2 = require("typeorm");
let CashiersService = class CashiersService {
    transactionsRepository;
    constructor(transactionsRepository) {
        this.transactionsRepository = transactionsRepository;
    }
    async findMyTransactions(cashierId, query) {
        const qb = this.transactionsRepository
            .createQueryBuilder('transaction')
            .leftJoinAndSelect('transaction.driver', 'driver')
            .leftJoinAndSelect('transaction.station', 'station')
            .leftJoinAndSelect('transaction.pump', 'pump')
            .leftJoinAndSelect('transaction.workSession', 'workSession')
            .where('transaction.cashierId = :cashierId', { cashierId })
            .orderBy('transaction.confirmedAt', 'DESC')
            .addOrderBy('transaction.createdAt', 'DESC');
        if (query.dateFrom) {
            qb.andWhere('COALESCE(transaction.confirmedAt, transaction.createdAt) >= :dateFrom', { dateFrom: this.startOfDay(query.dateFrom) });
        }
        if (query.dateTo) {
            qb.andWhere('COALESCE(transaction.confirmedAt, transaction.createdAt) <= :dateTo', { dateTo: this.endOfDay(query.dateTo) });
        }
        qb.skip((query.page - 1) * query.limit).take(query.limit);
        const [transactions, totalItems] = await qb.getManyAndCount();
        return (0, pagination_util_1.toPaginatedResponse)(transactions.map((transaction) => this.toResponse(transaction)), query.page, query.limit, totalItems);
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
    toResponse(transaction) {
        return {
            id: transaction.id,
            reference: transaction.reference,
            liters: transaction.liters,
            amount: transaction.amount,
            fuelType: transaction.fuelType,
            pumpPhotoUrl: transaction.pumpPhotoUrl,
            cashbackAmount: transaction.cashbackAmount,
            status: transaction.status,
            confirmedAt: transaction.confirmedAt,
            createdAt: transaction.createdAt,
            driver: {
                id: transaction.driver.id,
                firstName: transaction.driver.firstName,
                lastName: transaction.driver.lastName,
                phone: transaction.driver.phone,
            },
            station: {
                id: transaction.station.id,
                name: transaction.station.name,
                stationCode: transaction.station.stationCode,
                status: transaction.station.status,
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
        };
    }
};
exports.CashiersService = CashiersService;
exports.CashiersService = CashiersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], CashiersService);
//# sourceMappingURL=cashiers.service.js.map