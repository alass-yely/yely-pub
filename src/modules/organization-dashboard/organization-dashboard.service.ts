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
import { DriverOrganizationMembership } from '../organizations/entities/driver-organization-membership.entity';
import { OrganizationStaffAssignment } from '../organizations/entities/organization-staff-assignment.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { Station } from '../stations/entities/station.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { OrganizationDashboardTransactionsQueryDto } from './dto/organization-dashboard-transactions-query.dto';

type OrganizationMinimal = {
  id: string;
  name: string;
  affiliationCode: string;
  status: Organization['status'];
};

type OverviewMetrics = {
  totalDrivers: number;
  activeDrivers: number;
  totalTransactions: number;
  totalLiters: DecimalString;
  totalAmount: DecimalString;
  totalCashbackAmount: DecimalString;
};

export type DecimalString = string;

export type OrganizationDashboardDriverSummary = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  status: User['status'];
  affiliatedAt: Date;
};

type DashboardStationSummary = {
  id: string;
  name: string;
  stationCode: string;
  status: Station['status'];
};

export type OrganizationDashboardTransactionSummary = {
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
  station: DashboardStationSummary;
};

export type OrganizationDashboardStaffSummary = {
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

type OverviewTotalsRaw = {
  totalTransactions: string | null;
  totalLiters: string | null;
  totalAmount: string | null;
  totalCashbackAmount: string | null;
};

export type OrganizationDashboardOverviewResponse = {
  organization: OrganizationMinimal;
  metrics: OverviewMetrics;
  recentTransactions: OrganizationDashboardTransactionSummary[];
  recentDrivers: OrganizationDashboardDriverSummary[];
};

@Injectable()
export class OrganizationDashboardService {
  constructor(
    @InjectRepository(Organization)
    private readonly organizationsRepository: Repository<Organization>,
    @InjectRepository(DriverOrganizationMembership)
    private readonly driverMembershipsRepository: Repository<DriverOrganizationMembership>,
    @InjectRepository(OrganizationStaffAssignment)
    private readonly organizationAssignmentsRepository: Repository<OrganizationStaffAssignment>,
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
  ) {}

  async getMeOverview(
    userId: string,
    role: UserRole,
  ): Promise<OrganizationDashboardOverviewResponse> {
    const organization = await this.resolveOrganizationForUser(userId, role);

    const [
      totalDrivers,
      activeDrivers,
      totalsRaw,
      recentTransactions,
      recentDrivers,
    ] = await Promise.all([
      this.driverMembershipsRepository.count({
        where: { organizationId: organization.id },
      }),
      this.driverMembershipsRepository.count({
        where: { organizationId: organization.id, isActive: true },
      }),
      this.transactionsRepository
        .createQueryBuilder('transaction')
        .select('COUNT(transaction.id)', 'totalTransactions')
        .addSelect('COALESCE(SUM(transaction.liters), 0)', 'totalLiters')
        .addSelect('COALESCE(SUM(transaction.amount), 0)', 'totalAmount')
        .addSelect(
          'COALESCE(SUM(transaction.cashbackAmount), 0)',
          'totalCashbackAmount',
        )
        .where('transaction.organizationId = :organizationId', {
          organizationId: organization.id,
        })
        .andWhere('transaction.status = :status', {
          status: TransactionStatus.CONFIRMED,
        })
        .getRawOne<OverviewTotalsRaw>(),
      this.transactionsRepository
        .createQueryBuilder('transaction')
        .leftJoinAndSelect('transaction.driver', 'driver')
        .leftJoinAndSelect('transaction.station', 'station')
        .where('transaction.organizationId = :organizationId', {
          organizationId: organization.id,
        })
        .orderBy('transaction.confirmedAt', 'DESC')
        .addOrderBy('transaction.createdAt', 'DESC')
        .take(10)
        .getMany(),
      this.driverMembershipsRepository
        .createQueryBuilder('membership')
        .leftJoinAndSelect('membership.driver', 'driver')
        .where('membership.organizationId = :organizationId', {
          organizationId: organization.id,
        })
        .andWhere('membership.isActive = :isActive', { isActive: true })
        .orderBy('membership.createdAt', 'DESC')
        .take(10)
        .getMany(),
    ]);

    return {
      organization: this.toOrganizationMinimal(organization),
      metrics: {
        totalDrivers,
        activeDrivers,
        totalTransactions: this.toCount(totalsRaw?.totalTransactions),
        totalLiters: this.toDecimal(totalsRaw?.totalLiters),
        totalAmount: this.toDecimal(totalsRaw?.totalAmount),
        totalCashbackAmount: this.toDecimal(totalsRaw?.totalCashbackAmount),
      },
      recentTransactions: recentTransactions.map((transaction) =>
        this.toTransactionSummary(transaction),
      ),
      recentDrivers: recentDrivers.map((membership) =>
        this.toDriverSummary(membership),
      ),
    };
  }

  async getMeDrivers(
    userId: string,
    role: UserRole,
    page: number,
    limit: number,
  ): Promise<PaginatedResponse<OrganizationDashboardDriverSummary>> {
    const organization = await this.resolveOrganizationForUser(userId, role);
    const qb = this.driverMembershipsRepository
      .createQueryBuilder('membership')
      .leftJoinAndSelect('membership.driver', 'driver')
      .where('membership.organizationId = :organizationId', {
        organizationId: organization.id,
      })
      .andWhere('membership.isActive = :isActive', { isActive: true })
      .orderBy('membership.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [memberships, totalItems] = await qb.getManyAndCount();
    const data = memberships.map((membership) =>
      this.toDriverSummary(membership),
    );

    return toPaginatedResponse(data, page, limit, totalItems);
  }

  async getMeTransactions(
    userId: string,
    role: UserRole,
    query: OrganizationDashboardTransactionsQueryDto,
  ): Promise<PaginatedResponse<OrganizationDashboardTransactionSummary>> {
    const organization = await this.resolveOrganizationForUser(userId, role);
    const qb = this.transactionsRepository
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.driver', 'driver')
      .leftJoinAndSelect('transaction.station', 'station')
      .where('transaction.organizationId = :organizationId', {
        organizationId: organization.id,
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
  ): Promise<PaginatedResponse<OrganizationDashboardStaffSummary>> {
    const organization = await this.resolveOrganizationForUser(userId, role);
    const qb = this.organizationAssignmentsRepository
      .createQueryBuilder('assignment')
      .leftJoinAndSelect('assignment.user', 'user')
      .where('assignment.organizationId = :organizationId', {
        organizationId: organization.id,
      })
      .andWhere('assignment.isActive = :isActive', { isActive: true })
      .orderBy('assignment.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [assignments, totalItems] = await qb.getManyAndCount();
    const data = assignments.map((assignment) =>
      this.toStaffSummary(assignment),
    );

    return toPaginatedResponse(data, page, limit, totalItems);
  }

  private async resolveOrganizationForUser(
    userId: string,
    role: UserRole,
  ): Promise<Organization> {
    if (role === UserRole.ORG_OWNER) {
      const organization = await this.organizationsRepository.findOne({
        where: { ownerId: userId },
      });

      if (!organization) {
        throw new NotFoundException('Organization not found for owner');
      }

      return organization;
    }

    if (role === UserRole.ORG_MANAGER) {
      const assignment = await this.organizationAssignmentsRepository.findOne({
        where: {
          userId,
          isActive: true,
        },
        relations: { organization: true },
        order: { createdAt: 'DESC' },
      });

      if (!assignment?.organization) {
        throw new NotFoundException('Organization not found for manager');
      }

      return assignment.organization;
    }

    if (role === UserRole.YELY_ADMIN) {
      const ownedOrganization = await this.organizationsRepository.findOne({
        where: { ownerId: userId },
      });
      if (ownedOrganization) {
        return ownedOrganization;
      }

      const assignment = await this.organizationAssignmentsRepository.findOne({
        where: {
          userId,
          isActive: true,
        },
        relations: { organization: true },
        order: { createdAt: 'DESC' },
      });

      if (assignment?.organization) {
        return assignment.organization;
      }

      throw new BadRequestException(
        'No organization context available for YELY_ADMIN on /me scope. Use an organization-scoped endpoint instead.',
      );
    }

    throw new ForbiddenException(
      'Role is not allowed for organization dashboard',
    );
  }

  private toOrganizationMinimal(
    organization: Organization,
  ): OrganizationMinimal {
    return {
      id: organization.id,
      name: organization.name,
      affiliationCode: organization.affiliationCode,
      status: organization.status,
    };
  }

  private toDriverSummary(
    membership: DriverOrganizationMembership,
  ): OrganizationDashboardDriverSummary {
    return {
      id: membership.driver.id,
      firstName: membership.driver.firstName,
      lastName: membership.driver.lastName,
      phone: membership.driver.phone,
      status: membership.driver.status,
      affiliatedAt: membership.createdAt,
    };
  }

  private toStationSummary(station: Station): DashboardStationSummary {
    return {
      id: station.id,
      name: station.name,
      stationCode: station.stationCode,
      status: station.status,
    };
  }

  private toTransactionSummary(
    transaction: Transaction,
  ): OrganizationDashboardTransactionSummary {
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
      station: this.toStationSummary(transaction.station),
    };
  }

  private toStaffSummary(
    assignment: OrganizationStaffAssignment,
  ): OrganizationDashboardStaffSummary {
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
}
