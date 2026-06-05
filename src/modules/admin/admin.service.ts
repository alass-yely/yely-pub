import * as argon2 from 'argon2';
import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { TransactionStatus } from '../../common/enums/transaction-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { normalizePhoneNumber } from '../../common/utils/phone.util';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
import { DriverOrganizationMembership } from '../organizations/entities/driver-organization-membership.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { StationBrand } from '../station-brands/entities/station-brand.entity';
import { Station } from '../stations/entities/station.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { AdminUsersQueryDto } from './dto/admin-users-query.dto';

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

type AdminListUserRaw = {
  user_id: string;
  user_firstName: string;
  user_lastName: string;
  user_phone: string;
  user_role: UserRole;
  user_status: AccountStatus;
  user_createdAt: Date;
  affiliatedAt: Date | null;
  organization_id: string | null;
  organization_name: string | null;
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

export type AdminListUserResponse = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserRole;
  status: AccountStatus;
  createdAt: Date;
  affiliatedAt?: Date | null;
  organization?: {
    id: string;
    name: string;
  };
};

export type AdminStationOwnerResponse = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserRole;
  status: AccountStatus;
  createdAt: Date;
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
    @InjectRepository(DriverOrganizationMembership)
    private readonly driverMembershipsRepository: Repository<DriverOrganizationMembership>,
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

  async findAllUsers(
    query: AdminUsersQueryDto,
  ): Promise<PaginatedResponse<AdminListUserResponse>> {
    const organizationId = query.organizationId?.trim();
    const organizationName = query.organizationName?.trim();
    const hasOrganizationFilter = Boolean(organizationId || organizationName);

    if (hasOrganizationFilter && query.role && query.role !== UserRole.DRIVER) {
      throw new BadRequestException(
        'organization filter is only supported for DRIVER users',
      );
    }

    const effectiveRole = hasOrganizationFilter ? UserRole.DRIVER : query.role;

    const qb = this.usersRepository
      .createQueryBuilder('user')
      .select('user.id', 'user_id')
      .addSelect('user.firstName', 'user_firstName')
      .addSelect('user.lastName', 'user_lastName')
      .addSelect('user.phone', 'user_phone')
      .addSelect('user.role', 'user_role')
      .addSelect('user.status', 'user_status')
      .addSelect('user.createdAt', 'user_createdAt');

    if (hasOrganizationFilter) {
      const membershipsSubQb = this.driverMembershipsRepository
        .createQueryBuilder('membership')
        .distinctOn(['membership.driverId'])
        .innerJoin(
          Organization,
          'filtered_organization',
          'filtered_organization.id = membership.organizationId',
        )
        .select('membership.driverId', 'driverId')
        .addSelect('membership.organizationId', 'organizationId')
        .addSelect('filtered_organization.name', 'organizationName')
        .addSelect('membership.createdAt', 'affiliatedAt')
        .where('membership.isActive = :isActive', { isActive: true })
        .orderBy('membership.driverId', 'ASC')
        .addOrderBy('membership.createdAt', 'DESC');

      if (organizationId) {
        membershipsSubQb.andWhere(
          'membership.organizationId = :organizationId',
          {
            organizationId,
          },
        );
      } else if (organizationName) {
        membershipsSubQb.andWhere(
          'filtered_organization.name ILIKE :organizationName',
          {
            organizationName: `%${organizationName}%`,
          },
        );
      }

      qb.innerJoin(
        `(${membershipsSubQb.getQuery()})`,
        'driver_membership',
        'driver_membership."driverId" = user.id',
      )
        .setParameters(membershipsSubQb.getParameters())
        .addSelect('driver_membership."affiliatedAt"', 'affiliatedAt')
        .addSelect('driver_membership."organizationId"', 'organization_id')
        .addSelect('driver_membership."organizationName"', 'organization_name')
        .orderBy('driver_membership."affiliatedAt"', 'DESC')
        .addOrderBy('user.createdAt', 'DESC');
    } else {
      qb.addSelect('NULL', 'affiliatedAt')
        .addSelect('NULL', 'organization_id')
        .addSelect('NULL', 'organization_name')
        .orderBy('user.createdAt', 'DESC');
    }

    if (effectiveRole) {
      qb.andWhere('user.role = :role', { role: effectiveRole });
    }

    if (query.status) {
      qb.andWhere('user.status = :status', { status: query.status });
    }

    if (query.search?.trim()) {
      const search = `%${query.search.trim()}%`;
      qb.andWhere(
        '(user.firstName ILIKE :search OR user.lastName ILIKE :search OR user.phone ILIKE :search)',
        { search },
      );
    }

    const countQb = qb.clone();
    qb.skip((query.page - 1) * query.limit).take(query.limit);
    countQb.select('COUNT(DISTINCT user.id)', 'totalItems');
    countQb.orderBy();

    const [rows, countRaw] = await Promise.all([
      qb.getRawMany<AdminListUserRaw>(),
      countQb.getRawOne<{ totalItems: string }>(),
    ]);
    const totalItems = Number.parseInt(countRaw?.totalItems ?? '0', 10);

    const data = rows.map((row) => this.toAdminListUserResponse(row));
    return toPaginatedResponse(data, query.page, query.limit, totalItems);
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
        .leftJoin(Station, 'station', 'station.brandId = stationBrand.id')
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

  async createStationOwner(dto: {
    firstName: string;
    lastName: string;
    phone: string;
    pin: string;
  }): Promise<AdminStationOwnerResponse> {
    const normalizedPhone = normalizePhoneNumber(dto.phone);

    const existingUser = await this.usersRepository.findOne({
      where: { phone: normalizedPhone },
    });
    if (existingUser) {
      throw new ConflictException('Phone already exists');
    }

    const pinHash = await argon2.hash(dto.pin);
    const user = this.usersRepository.create({
      firstName: dto.firstName.trim(),
      lastName: dto.lastName.trim(),
      phone: normalizedPhone,
      pinHash,
      role: UserRole.STATION_OWNER,
      status: AccountStatus.ACTIVE,
      isPhoneVerified: true,
      qrCodeToken: null,
      referralCode: null,
      isTestAccount: false,
    });
    const savedUser = await this.usersRepository.save(user);

    return this.toAdminStationOwnerResponse(savedUser);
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

  private toAdminListUserResponse(
    row: AdminListUserRaw,
  ): AdminListUserResponse {
    const response: AdminListUserResponse = {
      id: row.user_id,
      firstName: row.user_firstName,
      lastName: row.user_lastName,
      phone: row.user_phone,
      role: row.user_role,
      status: row.user_status,
      createdAt: new Date(row.user_createdAt),
    };

    if (row.affiliatedAt) {
      response.affiliatedAt = new Date(row.affiliatedAt);
    }

    if (row.organization_id && row.organization_name) {
      response.organization = {
        id: row.organization_id,
        name: row.organization_name,
      };
    }

    return response;
  }

  private toAdminStationOwnerResponse(user: User): AdminStationOwnerResponse {
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt,
    };
  }

}
