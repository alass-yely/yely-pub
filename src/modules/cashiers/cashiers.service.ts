import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
import { Pump } from '../stations/entities/pump.entity';
import { StationWorkSessionStatus } from '../../common/enums/station-work-session-status.enum';
import { TransactionStatus } from '../../common/enums/transaction-status.enum';
import { Station } from '../stations/entities/station.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { Repository } from 'typeorm';
import { CashierTransactionsQueryDto } from './dto/cashier-transactions-query.dto';

type CashierTransactionResponse = {
  id: string;
  reference: string;
  liters: string;
  amount: string;
  fuelType: Transaction['fuelType'];
  pumpPhotoUrl: string;
  cashbackAmount: string;
  status: TransactionStatus;
  confirmedAt: Date | null;
  createdAt: Date;
  driver: {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
  };
  station: {
    id: string;
    name: string;
    stationCode: string;
    status: Station['status'];
  };
  pump: {
    id: string;
    label: string;
    pumpCode: string;
    fuelType: Pump['fuelType'];
  } | null;
  workSession: {
    id: string;
    status: StationWorkSessionStatus;
    openedAt: Date;
  } | null;
};

@Injectable()
export class CashiersService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
  ) {}

  async findMyTransactions(
    cashierId: string,
    query: CashierTransactionsQueryDto,
  ): Promise<PaginatedResponse<CashierTransactionResponse>> {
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
      qb.andWhere(
        'COALESCE(transaction.confirmedAt, transaction.createdAt) >= :dateFrom',
        { dateFrom: this.startOfDay(query.dateFrom) },
      );
    }

    if (query.dateTo) {
      qb.andWhere(
        'COALESCE(transaction.confirmedAt, transaction.createdAt) <= :dateTo',
        { dateTo: this.endOfDay(query.dateTo) },
      );
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    const [transactions, totalItems] = await qb.getManyAndCount();

    return toPaginatedResponse(
      transactions.map((transaction) => this.toResponse(transaction)),
      query.page,
      query.limit,
      totalItems,
    );
  }

  private startOfDay(value: string): Date {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Invalid dateFrom value');
    }
    date.setHours(0, 0, 0, 0);
    return date;
  }

  private endOfDay(value: string): Date {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Invalid dateTo value');
    }
    date.setHours(23, 59, 59, 999);
    return date;
  }

  private toResponse(transaction: Transaction): CashierTransactionResponse {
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
}
