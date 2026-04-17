import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { TransactionStatus } from '../../common/enums/transaction-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { Organization } from '../organizations/entities/organization.entity';
import { StationBrand } from '../station-brands/entities/station-brand.entity';
import { Station } from '../stations/entities/station.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';

type CountByRoleRaw = {
  role: UserRole;
  count: string;
};

type CountByStatusRaw = {
  status: AccountStatus;
  count: string;
};

type TransactionTotalsRaw = {
  transactionCount: string | null;
  totalLiters: string | null;
  totalAmount: string | null;
  totalCashbackAmount: string | null;
};

type StationBrandSummaryRaw = {
  stationBrandId: string;
  stationBrandName: string;
  stationBrandCode: string;
  stationCount: string | null;
  confirmedTransactionCount: string | null;
  totalLiters: string | null;
  totalAmount: string | null;
  totalCashbackAmount: string | null;
};

export type AdminUsersSummaryResponse = {
  totalUsers: number;
  totalDrivers: number;
  totalCashiers: number;
  totalStationManagers: number;
  totalStationOwners: number;
  totalOrgManagers: number;
  totalOrgOwners: number;
  totalYelyAdmins: number;
  activeUsers: number;
  pendingUsers: number;
  suspendedUsers: number;
  rejectedUsers: number;
  newDriversToday: number;
  newUsersToday: number;
};

export type AdminTransactionsSummaryResponse = {
  totalTransactionsConfirmed: number;
  totalLiters: string;
  totalAmount: string;
  totalCashbackAmount: string;
  transactionsToday: number;
  litersToday: string;
  amountToday: string;
  cashbackToday: string;
};

type StationByBrandSummary = {
  stationBrandId: string;
  stationBrandName: string;
  stationBrandCode: string;
  stationCount: number;
  confirmedTransactionCount: number;
  totalLiters: string;
  totalAmount: string;
  totalCashbackAmount: string;
};

export type AdminStationsSummaryResponse = {
  totalStations: number;
  activeStations: number;
  pendingStations: number;
  suspendedStations: number;
  rejectedStations: number;
  byBrand: StationByBrandSummary[];
};

export type AdminOrganizationsSummaryResponse = {
  totalOrganizations: number;
  activeOrganizations: number;
  pendingOrganizations: number;
  suspendedOrganizations: number;
  rejectedOrganizations: number;
};

export type AdminDashboardResponse = {
  users: AdminUsersSummaryResponse;
  transactions: AdminTransactionsSummaryResponse;
  stations: AdminStationsSummaryResponse;
  organizations: AdminOrganizationsSummaryResponse;
};

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
    @InjectRepository(Station)
    private readonly stationsRepository: Repository<Station>,
    @InjectRepository(StationBrand)
    private readonly stationBrandsRepository: Repository<StationBrand>,
    @InjectRepository(Organization)
    private readonly organizationsRepository: Repository<Organization>,
  ) {}

  async getDashboard(): Promise<AdminDashboardResponse> {
    const [users, transactions, stations, organizations] = await Promise.all([
      this.getUsersSummary(),
      this.getTransactionsSummary(),
      this.getStationsSummary(),
      this.getOrganizationsSummary(),
    ]);

    return {
      users,
      transactions,
      stations,
      organizations,
    };
  }

  async getUsersSummary(): Promise<AdminUsersSummaryResponse> {
    const { startOfDay, endOfDay } = this.getTodayRange();
    const [totalUsers, roleRows, statusRows, newUsersToday, newDriversToday] =
      await Promise.all([
        this.usersRepository.count(),
        this.usersRepository
          .createQueryBuilder('user')
          .select('user.role', 'role')
          .addSelect('COUNT(user.id)', 'count')
          .groupBy('user.role')
          .getRawMany<CountByRoleRaw>(),
        this.usersRepository
          .createQueryBuilder('user')
          .select('user.status', 'status')
          .addSelect('COUNT(user.id)', 'count')
          .groupBy('user.status')
          .getRawMany<CountByStatusRaw>(),
        this.usersRepository
          .createQueryBuilder('user')
          .where('user.createdAt >= :startOfDay', { startOfDay })
          .andWhere('user.createdAt < :endOfDay', { endOfDay })
          .getCount(),
        this.usersRepository
          .createQueryBuilder('user')
          .where('user.role = :driverRole', { driverRole: UserRole.DRIVER })
          .andWhere('user.createdAt >= :startOfDay', { startOfDay })
          .andWhere('user.createdAt < :endOfDay', { endOfDay })
          .getCount(),
      ]);

    const roleCounts = this.toRoleCountMap(roleRows);
    const statusCounts = this.toStatusCountMap(statusRows);

    return {
      totalUsers,
      totalDrivers: roleCounts[UserRole.DRIVER],
      totalCashiers: roleCounts[UserRole.CASHIER],
      totalStationManagers: roleCounts[UserRole.STATION_MANAGER],
      totalStationOwners: roleCounts[UserRole.STATION_OWNER],
      totalOrgManagers: roleCounts[UserRole.ORG_MANAGER],
      totalOrgOwners: roleCounts[UserRole.ORG_OWNER],
      totalYelyAdmins: roleCounts[UserRole.YELY_ADMIN],
      activeUsers: statusCounts[AccountStatus.ACTIVE],
      pendingUsers: statusCounts[AccountStatus.PENDING],
      suspendedUsers: statusCounts[AccountStatus.SUSPENDED],
      rejectedUsers: statusCounts[AccountStatus.REJECTED],
      newDriversToday,
      newUsersToday,
    };
  }

  async getTransactionsSummary(): Promise<AdminTransactionsSummaryResponse> {
    const { startOfDay, endOfDay } = this.getTodayRange();

    const [overallRaw, todayRaw] = await Promise.all([
      this.transactionsRepository
        .createQueryBuilder('transaction')
        .select('COUNT(transaction.id)', 'transactionCount')
        .addSelect('COALESCE(SUM(transaction.liters), 0)', 'totalLiters')
        .addSelect('COALESCE(SUM(transaction.amount), 0)', 'totalAmount')
        .addSelect(
          'COALESCE(SUM(transaction.cashbackAmount), 0)',
          'totalCashbackAmount',
        )
        .where('transaction.status = :status', {
          status: TransactionStatus.CONFIRMED,
        })
        .getRawOne<TransactionTotalsRaw>(),
      this.transactionsRepository
        .createQueryBuilder('transaction')
        .select('COUNT(transaction.id)', 'transactionCount')
        .addSelect('COALESCE(SUM(transaction.liters), 0)', 'totalLiters')
        .addSelect('COALESCE(SUM(transaction.amount), 0)', 'totalAmount')
        .addSelect(
          'COALESCE(SUM(transaction.cashbackAmount), 0)',
          'totalCashbackAmount',
        )
        .where('transaction.status = :status', {
          status: TransactionStatus.CONFIRMED,
        })
        .andWhere('transaction.confirmedAt >= :startOfDay', { startOfDay })
        .andWhere('transaction.confirmedAt < :endOfDay', { endOfDay })
        .getRawOne<TransactionTotalsRaw>(),
    ]);

    return {
      totalTransactionsConfirmed: this.toCount(overallRaw?.transactionCount),
      totalLiters: this.toDecimal(overallRaw?.totalLiters),
      totalAmount: this.toDecimal(overallRaw?.totalAmount),
      totalCashbackAmount: this.toDecimal(overallRaw?.totalCashbackAmount),
      transactionsToday: this.toCount(todayRaw?.transactionCount),
      litersToday: this.toDecimal(todayRaw?.totalLiters),
      amountToday: this.toDecimal(todayRaw?.totalAmount),
      cashbackToday: this.toDecimal(todayRaw?.totalCashbackAmount),
    };
  }

  async getStationsSummary(): Promise<AdminStationsSummaryResponse> {
    const [totalStations, statusRows, byBrandRaw] = await Promise.all([
      this.stationsRepository.count(),
      this.stationsRepository
        .createQueryBuilder('station')
        .select('station.status', 'status')
        .addSelect('COUNT(station.id)', 'count')
        .groupBy('station.status')
        .getRawMany<CountByStatusRaw>(),
      this.stationBrandsRepository
        .createQueryBuilder('stationBrand')
        .leftJoin(
          Station,
          'station',
          'station.brandId = stationBrand.id',
        )
        .leftJoin(
          Transaction,
          'transaction',
          'transaction.stationId = station.id AND transaction.status = :status',
          { status: TransactionStatus.CONFIRMED },
        )
        .select('stationBrand.id', 'stationBrandId')
        .addSelect('stationBrand.name', 'stationBrandName')
        .addSelect('stationBrand.code', 'stationBrandCode')
        .addSelect('COUNT(DISTINCT station.id)', 'stationCount')
        .addSelect('COUNT(transaction.id)', 'confirmedTransactionCount')
        .addSelect('COALESCE(SUM(transaction.liters), 0)', 'totalLiters')
        .addSelect('COALESCE(SUM(transaction.amount), 0)', 'totalAmount')
        .addSelect(
          'COALESCE(SUM(transaction.cashbackAmount), 0)',
          'totalCashbackAmount',
        )
        .groupBy('stationBrand.id')
        .addGroupBy('stationBrand.name')
        .addGroupBy('stationBrand.code')
        .orderBy('stationBrand.name', 'ASC')
        .getRawMany<StationBrandSummaryRaw>(),
    ]);

    const statusCounts = this.toStatusCountMap(statusRows);

    return {
      totalStations,
      activeStations: statusCounts[AccountStatus.ACTIVE],
      pendingStations: statusCounts[AccountStatus.PENDING],
      suspendedStations: statusCounts[AccountStatus.SUSPENDED],
      rejectedStations: statusCounts[AccountStatus.REJECTED],
      byBrand: byBrandRaw.map((row) => ({
        stationBrandId: row.stationBrandId,
        stationBrandName: row.stationBrandName,
        stationBrandCode: row.stationBrandCode,
        stationCount: this.toCount(row.stationCount),
        confirmedTransactionCount: this.toCount(row.confirmedTransactionCount),
        totalLiters: this.toDecimal(row.totalLiters),
        totalAmount: this.toDecimal(row.totalAmount),
        totalCashbackAmount: this.toDecimal(row.totalCashbackAmount),
      })),
    };
  }

  async getOrganizationsSummary(): Promise<AdminOrganizationsSummaryResponse> {
    const [totalOrganizations, statusRows] = await Promise.all([
      this.organizationsRepository.count(),
      this.organizationsRepository
        .createQueryBuilder('organization')
        .select('organization.status', 'status')
        .addSelect('COUNT(organization.id)', 'count')
        .groupBy('organization.status')
        .getRawMany<CountByStatusRaw>(),
    ]);

    const statusCounts = this.toStatusCountMap(statusRows);

    return {
      totalOrganizations,
      activeOrganizations: statusCounts[AccountStatus.ACTIVE],
      pendingOrganizations: statusCounts[AccountStatus.PENDING],
      suspendedOrganizations: statusCounts[AccountStatus.SUSPENDED],
      rejectedOrganizations: statusCounts[AccountStatus.REJECTED],
    };
  }

  private getTodayRange(): { startOfDay: Date; endOfDay: Date } {
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    return { startOfDay, endOfDay };
  }

  private toRoleCountMap(rows: CountByRoleRaw[]): Record<UserRole, number> {
    const counts: Record<UserRole, number> = {
      [UserRole.DRIVER]: 0,
      [UserRole.CASHIER]: 0,
      [UserRole.STATION_MANAGER]: 0,
      [UserRole.STATION_OWNER]: 0,
      [UserRole.ORG_MANAGER]: 0,
      [UserRole.ORG_OWNER]: 0,
      [UserRole.YELY_ADMIN]: 0,
    };

    for (const row of rows) {
      counts[row.role] = this.toCount(row.count);
    }

    return counts;
  }

  private toStatusCountMap(
    rows: CountByStatusRaw[],
  ): Record<AccountStatus, number> {
    const counts: Record<AccountStatus, number> = {
      [AccountStatus.PENDING]: 0,
      [AccountStatus.ACTIVE]: 0,
      [AccountStatus.SUSPENDED]: 0,
      [AccountStatus.REJECTED]: 0,
    };

    for (const row of rows) {
      counts[row.status] = this.toCount(row.count);
    }

    return counts;
  }

  private toCount(value: string | null | undefined): number {
    if (!value) {
      return 0;
    }
    return Number(value);
  }

  private toDecimal(value: string | null | undefined): string {
    return value ?? '0';
  }
}
