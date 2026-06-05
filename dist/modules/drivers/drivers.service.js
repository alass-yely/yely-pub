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
exports.DriversService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const account_status_enum_1 = require("../../common/enums/account-status.enum");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const pagination_util_1 = require("../../common/utils/pagination.util");
const cashback_service_1 = require("../cashback/cashback.service");
const network_service_1 = require("../network/network.service");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const user_entity_1 = require("../users/entities/user.entity");
let DriversService = class DriversService {
    usersRepository;
    transactionsRepository;
    cashbackService;
    networkService;
    constructor(usersRepository, transactionsRepository, cashbackService, networkService) {
        this.usersRepository = usersRepository;
        this.transactionsRepository = transactionsRepository;
        this.cashbackService = cashbackService;
        this.networkService = networkService;
    }
    async getDashboard(currentUser) {
        this.ensureDriver(currentUser);
        const driver = await this.getDriverByIdOrThrow(currentUser.id);
        const cashback = await this.cashbackService.getDriverSummary(currentUser.id);
        const recentTransactions = await this.getRecentTransactionsByDriverId(currentUser.id);
        return {
            driver: this.toDriverProfile(driver),
            qr: { token: driver.qrCodeToken },
            cashback,
            recentTransactions,
        };
    }
    async getMyTransactions(currentUser, query) {
        this.ensureDriver(currentUser);
        await this.getDriverByIdOrThrow(currentUser.id);
        return this.getPaginatedTransactionsByDriverId(currentUser.id, query);
    }
    async getMyCashbackSummary(currentUser) {
        this.ensureDriver(currentUser);
        await this.getDriverByIdOrThrow(currentUser.id);
        return this.cashbackService.getDriverSummary(currentUser.id);
    }
    async getMyQr(currentUser) {
        this.ensureDriver(currentUser);
        const driver = await this.getActiveDriverByIdOrThrow(currentUser.id);
        return {
            driverId: driver.id,
            qrCodeToken: driver.qrCodeToken,
        };
    }
    async rotateMyQrToken(currentUser) {
        this.ensureDriver(currentUser);
        const driver = await this.getActiveDriverByIdOrThrow(currentUser.id);
        driver.qrCodeToken = await this.generateUniqueQrCodeToken();
        const savedDriver = await this.usersRepository.save(driver);
        return {
            driverId: savedDriver.id,
            qrCodeToken: savedDriver.qrCodeToken,
        };
    }
    async resolveByQrToken(qrCodeToken) {
        const normalizedToken = qrCodeToken.trim();
        if (normalizedToken.length === 0) {
            throw new common_1.BadRequestException('QR token is required');
        }
        const driver = await this.usersRepository.findOne({
            where: {
                qrCodeToken: normalizedToken,
                role: user_role_enum_1.UserRole.DRIVER,
            },
        });
        if (!driver) {
            throw new common_1.NotFoundException('Driver not found for QR token');
        }
        if (driver.status !== account_status_enum_1.AccountStatus.ACTIVE) {
            throw new common_1.ForbiddenException('Driver account is not active');
        }
        return {
            id: driver.id,
            firstName: driver.firstName,
            lastName: driver.lastName,
            phone: driver.phone,
            role: driver.role,
            status: driver.status,
            qrCodeToken: driver.qrCodeToken,
        };
    }
    async getMyAffiliation(currentUser) {
        this.ensureDriver(currentUser);
        await this.getDriverByIdOrThrow(currentUser.id);
        return this.networkService.getActiveAffiliationForDriver(currentUser.id);
    }
    async getMyReferralSummary(currentUser) {
        this.ensureDriver(currentUser);
        await this.getActiveDriverByIdOrThrow(currentUser.id);
        return this.networkService.getDriverReferralSummary(currentUser.id);
    }
    async getMyReferralBonusSummary(currentUser) {
        this.ensureDriver(currentUser);
        await this.getActiveDriverByIdOrThrow(currentUser.id);
        return this.networkService.getReferralBonusSummaryForDriver(currentUser.id);
    }
    ensureDriver(currentUser) {
        if (currentUser.role !== user_role_enum_1.UserRole.DRIVER) {
            throw new common_1.ForbiddenException('Only DRIVER role can access this resource');
        }
    }
    async getDriverByIdOrThrow(driverId) {
        const driver = await this.usersRepository.findOne({
            where: { id: driverId },
        });
        if (!driver) {
            throw new common_1.NotFoundException('Driver not found');
        }
        if (driver.role !== user_role_enum_1.UserRole.DRIVER) {
            throw new common_1.ForbiddenException('Only DRIVER role can access this resource');
        }
        return driver;
    }
    async getActiveDriverByIdOrThrow(driverId) {
        const driver = await this.getDriverByIdOrThrow(driverId);
        if (driver.status !== account_status_enum_1.AccountStatus.ACTIVE) {
            throw new common_1.ForbiddenException('Driver account is not active');
        }
        return driver;
    }
    async generateUniqueQrCodeToken() {
        for (let i = 0; i < 10; i += 1) {
            const token = this.buildQrCodeTokenCandidate();
            const existing = await this.usersRepository.findOne({
                where: { qrCodeToken: token },
            });
            if (!existing) {
                return token;
            }
        }
        throw new common_1.BadRequestException('Unable to generate unique QR token');
    }
    buildQrCodeTokenCandidate() {
        const randomPart = Math.random().toString(36).slice(2, 10).toUpperCase();
        return `DRVQR-${Date.now()}-${randomPart}`;
    }
    async getRecentTransactionsByDriverId(driverId) {
        const transactions = await this.transactionsRepository
            .createQueryBuilder('transaction')
            .leftJoinAndSelect('transaction.station', 'station')
            .leftJoinAndSelect('station.brand', 'brand')
            .where('transaction.driverId = :driverId', { driverId })
            .orderBy('transaction.confirmedAt', 'DESC')
            .take(10)
            .getMany();
        return transactions.map((transaction) => this.toTransactionResponse(transaction));
    }
    async getPaginatedTransactionsByDriverId(driverId, query) {
        const qb = this.transactionsRepository
            .createQueryBuilder('transaction')
            .leftJoinAndSelect('transaction.station', 'station')
            .leftJoinAndSelect('station.brand', 'brand')
            .where('transaction.driverId = :driverId', { driverId })
            .orderBy('transaction.confirmedAt', 'DESC')
            .addOrderBy('transaction.createdAt', 'DESC');
        if (query.status) {
            qb.andWhere('transaction.status = :status', {
                status: query.status,
            });
        }
        if (query.dateFrom) {
            qb.andWhere('COALESCE(transaction.confirmedAt, transaction.createdAt) >= :dateFrom', {
                dateFrom: this.startOfDay(query.dateFrom),
            });
        }
        if (query.dateTo) {
            qb.andWhere('COALESCE(transaction.confirmedAt, transaction.createdAt) <= :dateTo', {
                dateTo: this.endOfDay(query.dateTo),
            });
        }
        qb.skip((query.page - 1) * query.limit).take(query.limit);
        const [transactions, totalItems] = await qb.getManyAndCount();
        const data = transactions.map((transaction) => this.toTransactionResponse(transaction));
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
    toDriverProfile(driver) {
        return {
            id: driver.id,
            firstName: driver.firstName,
            lastName: driver.lastName,
            phone: driver.phone,
            role: driver.role,
            status: driver.status,
        };
    }
    toTransactionResponse(transaction) {
        return {
            id: transaction.id,
            reference: transaction.reference,
            liters: transaction.liters,
            amount: transaction.amount,
            fuelType: transaction.fuelType,
            cashbackAmount: transaction.cashbackAmount,
            status: transaction.status,
            confirmedAt: transaction.confirmedAt,
            station: {
                id: transaction.station.id,
                name: transaction.station.name,
                stationCode: transaction.station.stationCode,
                brand: {
                    id: transaction.station.brand.id,
                    name: transaction.station.brand.name,
                    code: transaction.station.brand.code,
                },
            },
        };
    }
};
exports.DriversService = DriversService;
exports.DriversService = DriversService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        cashback_service_1.CashbackService,
        network_service_1.NetworkService])
], DriversService);
//# sourceMappingURL=drivers.service.js.map