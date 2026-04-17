import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TransactionStatus } from '../../common/enums/transaction-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
import { Transaction } from '../transactions/entities/transaction.entity';
import { StationStaffAssignment } from '../stations/entities/station-staff-assignment.entity';
import { Station } from '../stations/entities/station.entity';
import { User } from '../users/entities/user.entity';
import { StationDashboardTransactionsQueryDto } from './dto/station-dashboard-transactions-query.dto';

export type DecimalString = string;

type StationMinimal = {
  id: string;
  name: string;
  stationCode: string;
  status: Station['status'];
  brand: {
    id: string;
    name: string;
    code: string;
    cashbackRatePerLiter: DecimalString;
    isActive: boolean;
  } | null;
};

type OverviewMetrics = {
  // totalTransactions = toutes les transactions de la station (tous statuts).
  totalTransactions: number;
  // confirmedTransactions = sous-ensemble business (status CONFIRMED).
  confirmedTransactions: number;
  totalLiters: DecimalString;
  totalAmount: DecimalString;
  totalCashbackAmount: DecimalString;
  activeStaff: number;
  activeDrivers: number;
};

type TodayMetrics = {
  transactions: number;
  liters: DecimalString;
  amount: DecimalString;
  cashbackAmount: DecimalString;
};

export type StationDashboardTransactionSummary = {
  id: string;
  reference: string;
  liters: DecimalString;
  amount: DecimalString;
  cashbackAmount: DecimalString;
  fuelType: Transaction['fuelType'];
  status: Transaction['status'];
  confirmedAt: Date | null;
  driver: {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
  };
  organization: {
    id: string;
    name: string;
    affiliationCode: string;
    status: Transaction['organization'] extends null
      ? never
      : NonNullable<Transaction['organization']>['status'];
  } | null;
};

export type StationDashboardStaffSummary = {
  assignmentId: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: UserRole;
    status: User['status'];
  };
  isActive: boolean;
  createdAt: Date;
};

export type StationDashboardDriverSummary = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  status: User['status'];
  lastTransactionAt: Date | null;
};

export type StationDashboardOverviewResponse = {
  station: StationMinimal;
  metrics: OverviewMetrics;
  today: TodayMetrics;
  recentTransactions: StationDashboardTransactionSummary[];
};

type TransactionOverviewRaw = {
  totalTransactions: string | null;
  confirmedTransactions: string | null;
  totalLiters: string | null;
  totalAmount: string | null;
  totalCashbackAmount: string | null;
};

type TodayOverviewRaw = {
  transactions: string | null;
  liters: string | null;
  amount: string | null;
  cashbackAmount: string | null;
};

type DriverActivityRaw = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  status: User['status'];
  lastTransactionAt: Date | string | null;
};

@Injectable()
export class StationDashboardService {
  constructor(
    @InjectRepository(Station)
    private readonly stationsRepository: Repository<Station>,
    @InjectRepository(StationStaffAssignment)
    private readonly stationAssignmentsRepository: Repository<StationStaffAssignment>,
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
  ) {}

  async getMeOverview(
    userId: string,
    role: UserRole,
  ): Promise<StationDashboardOverviewResponse> {
    const station = await this.resolveStationForUser(userId, role);
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const [overviewRaw, todayRaw, activeStaff, activeDrivers, recentTransactions] =
      await Promise.all([
        this.transactionsRepository
          .createQueryBuilder('transaction')
          .select('COUNT(transaction.id)', 'totalTransactions')
          .addSelect(
            `SUM(CASE WHEN transaction.status = :confirmedStatus THEN 1 ELSE 0 END)`,
            'confirmedTransactions',
          )
          .addSelect(
            `COALESCE(SUM(CASE WHEN transaction.status = :confirmedStatus THEN transaction.liters ELSE 0 END), 0)`,
            'totalLiters',
          )
          .addSelect(
            `COALESCE(SUM(CASE WHEN transaction.status = :confirmedStatus THEN transaction.amount ELSE 0 END), 0)`,
            'totalAmount',
          )
          .addSelect(
            `COALESCE(SUM(CASE WHEN transaction.status = :confirmedStatus THEN transaction.cashbackAmount ELSE 0 END), 0)`,
            'totalCashbackAmount',
          )
          .where('transaction.stationId = :stationId', { stationId: station.id })
          .setParameter('confirmedStatus', TransactionStatus.CONFIRMED)
          .getRawOne<TransactionOverviewRaw>(),
        this.transactionsRepository
          .createQueryBuilder('transaction')
          .select('COUNT(transaction.id)', 'transactions')
          .addSelect('COALESCE(SUM(transaction.liters), 0)', 'liters')
          .addSelect('COALESCE(SUM(transaction.amount), 0)', 'amount')
          .addSelect('COALESCE(SUM(transaction.cashbackAmount), 0)', 'cashbackAmount')
          .where('transaction.stationId = :stationId', { stationId: station.id })
          .andWhere('transaction.status = :status', {
            status: TransactionStatus.CONFIRMED,
          })
          .andWhere('transaction.confirmedAt >= :startOfDay', { startOfDay })
          .andWhere('transaction.confirmedAt < :endOfDay', { endOfDay })
          .getRawOne<TodayOverviewRaw>(),
        this.stationAssignmentsRepository.count({
          where: { stationId: station.id, isActive: true },
        }),
        this.transactionsRepository
          .createQueryBuilder('transaction')
          .select('COUNT(DISTINCT transaction.driverId)', 'count')
          .where('transaction.stationId = :stationId', { stationId: station.id })
          .andWhere('transaction.status = :status', {
            status: TransactionStatus.CONFIRMED,
          })
          .getRawOne<{ count: string | null }>(),
        this.transactionsRepository
          .createQueryBuilder('transaction')
          .leftJoinAndSelect('transaction.driver', 'driver')
          .leftJoinAndSelect('transaction.organization', 'organization')
          .where('transaction.stationId = :stationId', { stationId: station.id })
          .andWhere('transaction.status = :status', {
            status: TransactionStatus.CONFIRMED,
          })
          .orderBy('transaction.confirmedAt', 'DESC')
          .addOrderBy('transaction.createdAt', 'DESC')
          .take(10)
          .getMany(),
      ]);

    return {
      station: this.toStationMinimal(station),
      metrics: {
        totalTransactions: this.toCount(overviewRaw?.totalTransactions),
        confirmedTransactions: this.toCount(overviewRaw?.confirmedTransactions),
        totalLiters: this.toDecimal(overviewRaw?.totalLiters),
        totalAmount: this.toDecimal(overviewRaw?.totalAmount),
        totalCashbackAmount: this.toDecimal(overviewRaw?.totalCashbackAmount),
        activeStaff,
        activeDrivers: this.toCount(activeDrivers?.count),
      },
      today: {
        transactions: this.toCount(todayRaw?.transactions),
        liters: this.toDecimal(todayRaw?.liters),
        amount: this.toDecimal(todayRaw?.amount),
        cashbackAmount: this.toDecimal(todayRaw?.cashbackAmount),
      },
      recentTransactions: recentTransactions.map((transaction) =>
        this.toTransactionSummary(transaction),
      ),
    };
  }

  async getMeTransactions(
    userId: string,
    role: UserRole,
    query: StationDashboardTransactionsQueryDto,
  ): Promise<PaginatedResponse<StationDashboardTransactionSummary>> {
    const station = await this.resolveStationForUser(userId, role);
    const qb = this.transactionsRepository
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.driver', 'driver')
      .leftJoinAndSelect('transaction.organization', 'organization')
      .where('transaction.stationId = :stationId', { stationId: station.id })
      .andWhere('transaction.status = :status', {
        status: TransactionStatus.CONFIRMED,
      })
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
    const data = transactions.map((transaction) =>
      this.toTransactionSummary(transaction),
    );

    return toPaginatedResponse(data, query.page, query.limit, totalItems);
  }

  async getMeStaff(
    userId: string,
    role: UserRole,
    page: number,
    limit: number,
  ): Promise<PaginatedResponse<StationDashboardStaffSummary>> {
    const station = await this.resolveStationForUser(userId, role);
    const qb = this.stationAssignmentsRepository
      .createQueryBuilder('assignment')
      .leftJoinAndSelect('assignment.user', 'user')
      .where('assignment.stationId = :stationId', { stationId: station.id })
      .andWhere('assignment.isActive = :isActive', { isActive: true })
      .orderBy('assignment.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [assignments, totalItems] = await qb.getManyAndCount();
    const data = assignments.map((assignment) => this.toStaffSummary(assignment));

    return toPaginatedResponse(data, page, limit, totalItems);
  }

  async getMeDrivers(
    userId: string,
    role: UserRole,
    page: number,
    limit: number,
  ): Promise<PaginatedResponse<StationDashboardDriverSummary>> {
    const station = await this.resolveStationForUser(userId, role);
    const driversQb = this.transactionsRepository
      .createQueryBuilder('transaction')
      .innerJoin('transaction.driver', 'driver')
      .select('driver.id', 'id')
      .addSelect('driver.firstName', 'firstName')
      .addSelect('driver.lastName', 'lastName')
      .addSelect('driver.phone', 'phone')
      .addSelect('driver.status', 'status')
      .addSelect(
        'MAX(COALESCE(transaction.confirmedAt, transaction.createdAt))',
        'lastTransactionAt',
      )
      .where('transaction.stationId = :stationId', { stationId: station.id })
      .andWhere('transaction.status = :status', {
        status: TransactionStatus.CONFIRMED,
      })
      .groupBy('driver.id')
      .addGroupBy('driver.firstName')
      .addGroupBy('driver.lastName')
      .addGroupBy('driver.phone')
      .addGroupBy('driver.status')
      .orderBy('lastTransactionAt', 'DESC')
      .offset((page - 1) * limit)
      .limit(limit);

    const [rawDrivers, rawCount] = await Promise.all([
      driversQb.getRawMany<DriverActivityRaw>(),
      this.transactionsRepository
        .createQueryBuilder('transaction')
        .select('COUNT(DISTINCT transaction.driverId)', 'count')
        .where('transaction.stationId = :stationId', { stationId: station.id })
        .andWhere('transaction.status = :status', {
          status: TransactionStatus.CONFIRMED,
        })
        .getRawOne<{ count: string | null }>(),
    ]);

    const data = rawDrivers.map((driver) => ({
      id: driver.id,
      firstName: driver.firstName,
      lastName: driver.lastName,
      phone: driver.phone,
      status: driver.status,
      lastTransactionAt: this.toDate(driver.lastTransactionAt),
    }));

    return toPaginatedResponse(data, page, limit, this.toCount(rawCount?.count));
  }

  private async resolveStationForUser(
    userId: string,
    role: UserRole,
  ): Promise<Station> {
    if (role === UserRole.STATION_OWNER) {
      const station = await this.stationsRepository.findOne({
        where: { ownerId: userId },
        relations: { brand: true },
      });

      if (!station) {
        throw new NotFoundException('Station not found for owner');
      }

      return station;
    }

    if (role === UserRole.STATION_MANAGER) {
      const assignment = await this.stationAssignmentsRepository.findOne({
        where: { userId, isActive: true },
        relations: { station: { brand: true } },
        order: { createdAt: 'DESC' },
      });

      if (!assignment?.station) {
        throw new NotFoundException('Station not found for manager');
      }

      return assignment.station;
    }

    if (role === UserRole.YELY_ADMIN) {
      const ownedStation = await this.stationsRepository.findOne({
        where: { ownerId: userId },
        relations: { brand: true },
      });
      if (ownedStation) {
        return ownedStation;
      }

      const assignment = await this.stationAssignmentsRepository.findOne({
        where: { userId, isActive: true },
        relations: { station: { brand: true } },
        order: { createdAt: 'DESC' },
      });
      if (assignment?.station) {
        return assignment.station;
      }

      throw new BadRequestException(
        'No station context available for YELY_ADMIN on /me scope. Use a station-scoped endpoint instead.',
      );
    }

    throw new ForbiddenException('Role is not allowed for station dashboard');
  }

  private toStationMinimal(station: Station): StationMinimal {
    return {
      id: station.id,
      name: station.name,
      stationCode: station.stationCode,
      status: station.status,
      brand: station.brand
        ? {
            id: station.brand.id,
            name: station.brand.name,
            code: station.brand.code,
            cashbackRatePerLiter: station.brand.cashbackRatePerLiter,
            isActive: station.brand.isActive,
          }
        : null,
    };
  }

  private toTransactionSummary(
    transaction: Transaction,
  ): StationDashboardTransactionSummary {
    return {
      id: transaction.id,
      reference: transaction.reference,
      liters: transaction.liters,
      amount: transaction.amount,
      cashbackAmount: transaction.cashbackAmount,
      fuelType: transaction.fuelType,
      status: transaction.status,
      confirmedAt: transaction.confirmedAt,
      driver: {
        id: transaction.driver.id,
        firstName: transaction.driver.firstName,
        lastName: transaction.driver.lastName,
        phone: transaction.driver.phone,
      },
      organization: transaction.organization
        ? {
            id: transaction.organization.id,
            name: transaction.organization.name,
            affiliationCode: transaction.organization.affiliationCode,
            status: transaction.organization.status,
          }
        : null,
    };
  }

  private toStaffSummary(
    assignment: StationStaffAssignment,
  ): StationDashboardStaffSummary {
    return {
      assignmentId: assignment.id,
      user: {
        id: assignment.user.id,
        firstName: assignment.user.firstName,
        lastName: assignment.user.lastName,
        phone: assignment.user.phone,
        role: assignment.user.role,
        status: assignment.user.status,
      },
      isActive: assignment.isActive,
      createdAt: assignment.createdAt,
    };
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

  private toCount(value?: string | null): number {
    if (!value) {
      return 0;
    }

    return Number(value);
  }

  private toDecimal(value?: string | null): DecimalString {
    return value ?? '0';
  }

  private toDate(value: Date | string | null): Date | null {
    if (!value) {
      return null;
    }

    if (value instanceof Date) {
      return value;
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return null;
    }

    return parsed;
  }
}
