import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { TransactionStatus } from '../../common/enums/transaction-status.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { CreateFraudAlertDto } from './dto/create-fraud-alert.dto';
import { FraudAlertsQueryDto } from './dto/fraud-alerts-query.dto';
import { ResolveFraudAlertDto } from './dto/resolve-fraud-alert.dto';
import { FraudAlert } from './entities/fraud-alert.entity';

const RULE_MISSING_PUMP_PHOTO = 'MISSING_PUMP_PHOTO';
const RULE_INACTIVE_STATION_USED = 'INACTIVE_STATION_USED';
const RULE_INACTIVE_OPERATOR_USED = 'INACTIVE_OPERATOR_USED';
const RULE_EXTREME_LITERS = 'EXTREME_LITERS';
const RULE_EXTREME_AMOUNT = 'EXTREME_AMOUNT';

const EXTREME_LITERS_THRESHOLD = 200;
const EXTREME_AMOUNT_THRESHOLD = 500000;

type UserSummary = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: User['role'];
  status: User['status'];
};

type TransactionSummary = {
  id: string;
  reference: string;
  liters: string;
  amount: string;
  fuelType: Transaction['fuelType'];
  cashbackAmount: string;
  status: TransactionStatus;
  confirmedAt: Date | null;
  station: {
    id: string;
    name: string;
    stationCode: string;
    status: Transaction['station']['status'];
  };
  cashier: UserSummary;
  driver: UserSummary;
};

export type FraudAlertResponse = {
  id: string;
  ruleCode: string;
  reason: string;
  isResolved: boolean;
  resolvedById: string | null;
  resolvedAt: Date | null;
  transaction: TransactionSummary;
  createdAt: Date;
  updatedAt: Date;
};

type AlertCandidate = {
  ruleCode: string;
  reason: string;
};

@Injectable()
export class FraudService {
  constructor(
    @InjectRepository(FraudAlert)
    private readonly fraudAlertsRepository: Repository<FraudAlert>,
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
  ) {}

  async createFromTransaction(
    dto: CreateFraudAlertDto,
  ): Promise<FraudAlertResponse[]> {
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
      .map((candidate) =>
        this.fraudAlertsRepository.create({
          transactionId: transaction.id,
          ruleCode: candidate.ruleCode,
          reason: candidate.reason,
          isResolved: false,
          resolvedAt: null,
          resolvedById: null,
        }),
      );

    if (newAlerts.length === 0) {
      return [];
    }

    const savedAlerts = await this.fraudAlertsRepository.save(newAlerts);
    savedAlerts.forEach((alert) => {
      alert.transaction = transaction;
    });

    return savedAlerts.map((alert) => this.toResponse(alert));
  }

  async findAll(
    query: FraudAlertsQueryDto,
  ): Promise<PaginatedResponse<FraudAlertResponse>> {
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

    return toPaginatedResponse(data, query.page, query.limit, totalItems);
  }

  async findById(id: string): Promise<FraudAlertResponse> {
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
      throw new NotFoundException('Fraud alert not found');
    }

    return this.toResponse(alert);
  }

  async resolveAlert(
    id: string,
    dto: ResolveFraudAlertDto,
  ): Promise<FraudAlertResponse> {
    const alert = await this.fraudAlertsRepository.findOne({ where: { id } });

    if (!alert) {
      throw new NotFoundException('Fraud alert not found');
    }

    if (!alert.isResolved) {
      alert.isResolved = true;
      alert.resolvedAt = new Date();
      alert.resolvedById = dto.resolvedById ?? null;
      await this.fraudAlertsRepository.save(alert);
    } else if (dto.resolvedById && !alert.resolvedById) {
      alert.resolvedById = dto.resolvedById;
      await this.fraudAlertsRepository.save(alert);
    }

    return this.findById(id);
  }

  private async getTransactionOrThrow(transactionId: string): Promise<Transaction> {
    const transaction = await this.transactionsRepository.findOne({
      where: { id: transactionId },
      relations: {
        station: true,
        cashier: true,
        driver: true,
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return transaction;
  }

  private buildCandidates(transaction: Transaction): AlertCandidate[] {
    const candidates: AlertCandidate[] = [];

    if (!transaction.pumpPhotoUrl || transaction.pumpPhotoUrl.trim().length === 0) {
      candidates.push({
        ruleCode: RULE_MISSING_PUMP_PHOTO,
        reason: 'Transaction has no valid pump photo',
      });
    }

    if (
      transaction.station &&
      transaction.station.status !== AccountStatus.ACTIVE
    ) {
      candidates.push({
        ruleCode: RULE_INACTIVE_STATION_USED,
        reason: `Transaction used a non-active station (${transaction.station.status})`,
      });
    }

    if (
      transaction.cashier &&
      transaction.cashier.status !== AccountStatus.ACTIVE
    ) {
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

  private toNumber(value: string): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  private toResponse(alert: FraudAlert): FraudAlertResponse {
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
}
