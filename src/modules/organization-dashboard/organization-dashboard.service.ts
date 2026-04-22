import * as argon2 from 'argon2';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomInt } from 'crypto';
import { DataSource, Repository } from 'typeorm';
import { AccountStatus } from '../../common/enums/account-status.enum';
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
import { CreateOrganizationManagerDto } from './dto/create-organization-manager.dto';
import { OrganizationDashboardTransactionsQueryDto } from './dto/organization-dashboard-transactions-query.dto';
import { UpdateOrganizationMeProfileDto } from './dto/update-organization-me-profile.dto';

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

export type OrganizationMeDashboardOverviewResponse = {
  organizationId: string;
  organizationName: string;
  affiliationCode: string;
  totalDrivers: number;
  totalManagers: number;
};

export type OrganizationMeDashboardDriverItem = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  status: User['status'];
  affiliatedAt: Date;
  lastActivityAt: Date | null;
};

export type OrganizationMeDashboardDriversResponse = {
  items: OrganizationMeDashboardDriverItem[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type OrganizationMeDashboardStaffItem = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
  status: User['status'];
  createdAt: Date;
};

export type OrganizationMeDashboardStaffResponse = {
  items: OrganizationMeDashboardStaffItem[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type OrganizationMeProfileResponse = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
};

export type OrganizationMeManagerResponse = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
  status: User['status'];
  role: User['role'];
  createdAt: Date;
};

@Injectable()
export class OrganizationDashboardService {
  constructor(
    @InjectRepository(Organization)
    private readonly organizationsRepository: Repository<Organization>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(DriverOrganizationMembership)
    private readonly driverMembershipsRepository: Repository<DriverOrganizationMembership>,
    @InjectRepository(OrganizationStaffAssignment)
    private readonly organizationAssignmentsRepository: Repository<OrganizationStaffAssignment>,
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
    private readonly dataSource: DataSource,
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

  async getOrganizationsMeDashboardOverview(
    userId: string,
    role: UserRole,
  ): Promise<OrganizationMeDashboardOverviewResponse> {
    const organization = await this.resolveOrganizationForUser(userId, role);

    const [totalDrivers, totalManagers] = await Promise.all([
      this.driverMembershipsRepository.count({
        where: { organizationId: organization.id, isActive: true },
      }),
      this.organizationAssignmentsRepository
        .createQueryBuilder('assignment')
        .leftJoin('assignment.user', 'user')
        .where('assignment.organizationId = :organizationId', {
          organizationId: organization.id,
        })
        .andWhere('assignment.isActive = :isActive', { isActive: true })
        .andWhere('user.role = :role', { role: UserRole.ORG_MANAGER })
        .getCount(),
    ]);

    return {
      organizationId: organization.id,
      organizationName: organization.name,
      affiliationCode: organization.affiliationCode,
      totalDrivers,
      totalManagers,
    };
  }

  async getOrganizationsMeDashboardDrivers(
    userId: string,
    role: UserRole,
    page: number,
    pageSize: number,
  ): Promise<OrganizationMeDashboardDriversResponse> {
    const organization = await this.resolveOrganizationForUser(userId, role);

    const qb = this.driverMembershipsRepository
      .createQueryBuilder('membership')
      .leftJoinAndSelect('membership.driver', 'driver')
      .where('membership.organizationId = :organizationId', {
        organizationId: organization.id,
      })
      .andWhere('membership.isActive = :isActive', { isActive: true })
      .orderBy('membership.createdAt', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize);

    const [memberships, totalItems] = await qb.getManyAndCount();

    return {
      items: memberships.map((membership) => ({
        id: membership.driver.id,
        firstName: membership.driver.firstName,
        lastName: membership.driver.lastName,
        phone: membership.driver.phone,
        status: membership.driver.status,
        affiliatedAt: membership.createdAt,
        lastActivityAt: membership.driver.lastLoginAt,
      })),
      page,
      pageSize,
      totalItems,
      totalPages: totalItems === 0 ? 0 : Math.ceil(totalItems / pageSize),
    };
  }

  async getOrganizationsMeDashboardStaff(
    userId: string,
    role: UserRole,
    page: number,
    pageSize: number,
  ): Promise<OrganizationMeDashboardStaffResponse> {
    const organization = await this.resolveOrganizationForUser(userId, role);

    const qb = this.organizationAssignmentsRepository
      .createQueryBuilder('assignment')
      .leftJoinAndSelect('assignment.user', 'user')
      .where('assignment.organizationId = :organizationId', {
        organizationId: organization.id,
      })
      .andWhere('assignment.isActive = :isActive', { isActive: true })
      .andWhere('user.role = :role', { role: UserRole.ORG_MANAGER })
      .orderBy('assignment.createdAt', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize);

    const [assignments, totalItems] = await qb.getManyAndCount();

    return {
      items: assignments.map((assignment) => ({
        id: assignment.user.id,
        firstName: assignment.user.firstName,
        lastName: assignment.user.lastName,
        phone: assignment.user.phone,
        email: assignment.user.email,
        status: assignment.user.status,
        createdAt: assignment.createdAt,
      })),
      page,
      pageSize,
      totalItems,
      totalPages: totalItems === 0 ? 0 : Math.ceil(totalItems / pageSize),
    };
  }

  async getOrganizationMeProfile(
    userId: string,
    role: UserRole,
  ): Promise<OrganizationMeProfileResponse> {
    const organization = await this.resolveOrganizationForUser(userId, role);
    const user = await this.usersRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      email: user.email ?? organization.email ?? null,
    };
  }

  async updateOrganizationMeProfile(
    userId: string,
    role: UserRole,
    dto: UpdateOrganizationMeProfileDto,
  ): Promise<OrganizationMeProfileResponse> {
    const organization = await this.resolveOrganizationForUser(userId, role);
    const user = await this.usersRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const normalizedPhone = this.normalizePhone(dto.phone);
    const normalizedEmail = dto.email?.trim().toLowerCase() ?? null;

    const [existingPhone, existingEmail] = await Promise.all([
      this.usersRepository.findOne({ where: { phone: normalizedPhone } }),
      normalizedEmail
        ? this.usersRepository.findOne({ where: { email: normalizedEmail } })
        : Promise.resolve(null),
    ]);

    if (existingPhone && existingPhone.id !== user.id) {
      throw new ConflictException('Phone already exists');
    }

    if (existingEmail && existingEmail.id !== user.id) {
      throw new ConflictException('Email already exists');
    }

    user.firstName = dto.firstName.trim();
    user.lastName = dto.lastName.trim();
    user.phone = normalizedPhone;
    user.email = normalizedEmail;
    const savedUser = await this.usersRepository.save(user);

    if (savedUser.role === UserRole.ORG_OWNER && normalizedEmail) {
      organization.email = normalizedEmail;
      await this.organizationsRepository.save(organization);
    }

    return {
      firstName: savedUser.firstName,
      lastName: savedUser.lastName,
      phone: savedUser.phone,
      email: savedUser.email,
    };
  }

  async createOrganizationManager(
    userId: string,
    role: UserRole,
    dto: CreateOrganizationManagerDto,
  ): Promise<OrganizationMeManagerResponse> {
    const organization = await this.resolveOrganizationForUser(userId, role);
    const normalizedPhone = this.normalizePhone(dto.phone);
    const normalizedEmail = dto.email?.trim().toLowerCase() ?? null;

    const createdManager = await this.dataSource.transaction(async (manager) => {
      const usersRepository = manager.getRepository(User);
      const assignmentsRepository = manager.getRepository(
        OrganizationStaffAssignment,
      );

      const [existingPhone, existingEmail] = await Promise.all([
        usersRepository.findOne({ where: { phone: normalizedPhone } }),
        normalizedEmail
          ? usersRepository.findOne({ where: { email: normalizedEmail } })
          : Promise.resolve(null),
      ]);

      if (existingPhone) {
        throw new ConflictException('Phone already exists');
      }

      if (existingEmail) {
        throw new ConflictException('Email already exists');
      }

      const temporaryPin = this.generateTemporaryPin();
      const pinHash = await argon2.hash(temporaryPin);

      const createdUser = usersRepository.create({
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        phone: normalizedPhone,
        email: normalizedEmail,
        role: UserRole.ORG_MANAGER,
        status: AccountStatus.PENDING,
        isPhoneVerified: true,
        pinHash,
        qrCodeToken: null,
        referralCode: null,
        isTestAccount: false,
      });
      const savedUser = await usersRepository.save(createdUser);

      const assignment = assignmentsRepository.create({
        userId: savedUser.id,
        organizationId: organization.id,
        isActive: true,
      });
      await assignmentsRepository.save(assignment);

      return savedUser;
    });

    return {
      id: createdManager.id,
      firstName: createdManager.firstName,
      lastName: createdManager.lastName,
      phone: createdManager.phone,
      email: createdManager.email,
      status: createdManager.status,
      role: createdManager.role,
      createdAt: createdManager.createdAt,
    };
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

  private normalizePhone(phone: string): string {
    const clean = phone.replace(/\D/g, '');
    const normalized = clean.startsWith('00') ? clean.slice(2) : clean;

    if (normalized.startsWith('225')) {
      return `+${normalized}`;
    }

    return `+225${normalized}`;
  }

  private generateTemporaryPin(): string {
    return randomInt(100000, 1000000).toString();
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
