import {
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListQueryDto } from '../../common/dto/list-query.dto';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { AuditAction } from '../../common/enums/audit-action.enum';
import { TransactionStatus } from '../../common/enums/transaction-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
import { AuditLog } from '../audit-logs/entities/audit-log.entity';
import { StationBrand } from '../station-brands/entities/station-brand.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { UsersService } from '../users/users.service';
import { AdminStationsQueryDto } from './dto/admin-stations-query.dto';
import { CreateStationDto } from './dto/create-station.dto';
import { CreateMyStationDto } from './dto/create-my-station.dto';
import { MyStationsQueryDto } from './dto/my-stations-query.dto';
import { UpdateMyStationDto } from './dto/update-my-station.dto';
import { UpdateStationStatusDto } from './dto/update-station-status.dto';
import { UpdateStationDto } from './dto/update-station.dto';
import { Station } from './entities/station.entity';

type StationBrandSummary = {
  id: string;
  name: string;
  code: string;
  cashbackRatePerLiter: string;
  isActive: boolean;
};

type StationOwnerSummary = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserRole;
  status: AccountStatus;
};

export type StationResponse = {
  id: string;
  name: string;
  stationCode: string;
  ownerId: string;
  rccm: string | null;
  managerName: string | null;
  address: string | null;
  status: Station['status'];
  kycStatus: Station['kycStatus'];
  brand: StationBrandSummary;
  owner: StationOwnerSummary;
  createdAt: Date;
  updatedAt: Date;
};

type StationDashboardTransactionActor = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
};

type StationDashboardCashier = StationDashboardTransactionActor & {
  role: UserRole;
};

export type StationDashboardTransactionResponse = {
  id: string;
  reference: string;
  liters: string;
  amount: string;
  fuelType: Transaction['fuelType'];
  cashbackAmount: string;
  status: Transaction['status'];
  confirmedAt: Date | null;
  driver: StationDashboardTransactionActor;
  cashier: StationDashboardCashier;
};

type StationDashboardTotals = {
  transactionCount: number;
  totalLiters: string;
  totalAmount: string;
  totalCashbackAmount: string;
};

export type StationDashboardResponse = {
  station: {
    id: string;
    name: string;
    stationCode: string;
    status: Station['status'];
    brand: StationBrandSummary;
  };
  today: StationDashboardTotals;
  overall: StationDashboardTotals;
  recentTransactions: StationDashboardTransactionResponse[];
};

type TransactionTotalsRaw = {
  transactionCount: string | null;
  totalLiters: string | null;
  totalAmount: string | null;
  totalCashbackAmount: string | null;
};

@Injectable()
export class StationsService {
  constructor(
    @InjectRepository(Station)
    private readonly stationsRepository: Repository<Station>,
    @InjectRepository(StationBrand)
    private readonly stationBrandsRepository: Repository<StationBrand>,
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
    @InjectRepository(AuditLog)
    private readonly auditLogsRepository: Repository<AuditLog>,
    private readonly usersService: UsersService,
  ) {}

  async findAll(query: ListQueryDto): Promise<PaginatedResponse<StationResponse>> {
    const qb = this.stationsRepository
      .createQueryBuilder('station')
      .leftJoinAndSelect('station.brand', 'brand')
      .leftJoinAndSelect('station.owner', 'owner')
      .orderBy('station.name', 'ASC');

    if (query.q?.trim()) {
      qb.andWhere(
        '(station.name ILIKE :q OR station.stationCode ILIKE :q OR brand.name ILIKE :q)',
        { q: `%${query.q.trim()}%` },
      );
    }

    if (query.status?.trim()) {
      qb.andWhere('station.status = :status', {
        status: query.status.trim().toUpperCase(),
      });
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    const [stations, totalItems] = await qb.getManyAndCount();
    const data = stations.map((station) => this.toResponse(station));

    return toPaginatedResponse(data, query.page, query.limit, totalItems);
  }

  async createMyStation(
    ownerId: string,
    dto: CreateMyStationDto,
  ): Promise<StationResponse> {
    await this.validateBrand(dto.brandId);

    const station = this.stationsRepository.create({
      name: dto.name,
      stationCode: await this.generateUniqueStationCode(),
      brandId: dto.brandId,
      ownerId,
      address: dto.address?.trim() || null,
      status: AccountStatus.ACTIVE,
    });

    const savedStation = await this.stationsRepository.save(station);
    await this.logAudit(
      AuditAction.STATION_CREATED,
      ownerId,
      'STATION',
      savedStation.id,
      {
        ownerId: savedStation.ownerId,
        brandId: savedStation.brandId,
        stationCode: savedStation.stationCode,
      },
    );

    return this.findById(savedStation.id);
  }

  async findMyStations(
    ownerId: string,
    query: MyStationsQueryDto,
  ): Promise<PaginatedResponse<StationResponse>> {
    const qb = this.stationsRepository
      .createQueryBuilder('station')
      .leftJoinAndSelect('station.brand', 'brand')
      .leftJoinAndSelect('station.owner', 'owner')
      .where('station.ownerId = :ownerId', { ownerId })
      .orderBy('station.createdAt', 'DESC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit);

    const [stations, totalItems] = await qb.getManyAndCount();
    const data = stations.map((station) => this.toResponse(station));
    return toPaginatedResponse(data, query.page, query.limit, totalItems);
  }

  async findMyStationById(ownerId: string, stationId: string): Promise<StationResponse> {
    const station = await this.stationsRepository.findOne({
      where: { id: stationId, ownerId },
      relations: { brand: true, owner: true },
    });

    if (!station) {
      throw new NotFoundException('Station not found');
    }

    return this.toResponse(station);
  }

  async updateMyStation(
    ownerId: string,
    stationId: string,
    dto: UpdateMyStationDto,
  ): Promise<StationResponse> {
    const station = await this.stationsRepository.findOne({
      where: { id: stationId, ownerId },
    });
    if (!station) {
      throw new NotFoundException('Station not found');
    }

    if (dto.brandId && dto.brandId !== station.brandId) {
      await this.validateBrand(dto.brandId);
      station.brandId = dto.brandId;
    }

    if (dto.name !== undefined) {
      station.name = dto.name;
    }

    if (dto.address !== undefined) {
      station.address = dto.address || null;
    }

    const savedStation = await this.stationsRepository.save(station);
    return this.findMyStationById(ownerId, savedStation.id);
  }

  async findAllAdminStations(
    query: AdminStationsQueryDto,
  ): Promise<PaginatedResponse<StationResponse>> {
    const qb = this.stationsRepository
      .createQueryBuilder('station')
      .leftJoinAndSelect('station.brand', 'brand')
      .leftJoinAndSelect('station.owner', 'owner')
      .orderBy('station.createdAt', 'DESC');

    if (query.status) {
      qb.andWhere('station.status = :status', { status: query.status });
    }

    if (query.brandId) {
      qb.andWhere('station.brandId = :brandId', { brandId: query.brandId });
    }

    if (query.ownerId) {
      qb.andWhere('station.ownerId = :ownerId', { ownerId: query.ownerId });
    }

    if (query.search?.trim()) {
      const search = `%${query.search.trim()}%`;
      qb.andWhere(
        '(station.name ILIKE :search OR station.stationCode ILIKE :search OR station.address ILIKE :search OR brand.name ILIKE :search OR owner.firstName ILIKE :search OR owner.lastName ILIKE :search OR owner.phone ILIKE :search)',
        { search },
      );
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);
    const [stations, totalItems] = await qb.getManyAndCount();
    const data = stations.map((station) => this.toResponse(station));
    return toPaginatedResponse(data, query.page, query.limit, totalItems);
  }

  async updateStationStatusByAdmin(
    stationId: string,
    dto: UpdateStationStatusDto,
  ): Promise<StationResponse> {
    const station = await this.stationsRepository.findOne({
      where: { id: stationId },
    });
    if (!station) {
      throw new NotFoundException('Station not found');
    }

    station.status = dto.status;
    const savedStation = await this.stationsRepository.save(station);
    return this.findById(savedStation.id);
  }

  async findById(id: string): Promise<StationResponse> {
    const station = await this.stationsRepository.findOne({
      where: { id },
      relations: { brand: true, owner: true },
    });

    if (!station) {
      throw new NotFoundException('Station not found');
    }

    return this.toResponse(station);
  }

  async create(dto: CreateStationDto): Promise<StationResponse> {
    await this.ensureUniqueStationCode(dto.stationCode);
    await this.validateBrand(dto.brandId);
    await this.validateOwner(dto.ownerId);

    const station = this.stationsRepository.create({
      name: dto.name,
      stationCode: dto.stationCode,
      brandId: dto.brandId,
      ownerId: dto.ownerId,
      rccm: dto.rccm ?? null,
      managerName: dto.managerName ?? null,
      address: dto.address ?? null,
    });

    await this.stationsRepository.save(station);
    await this.logAudit(
      AuditAction.STATION_CREATED,
      null,
      'STATION',
      station.id,
      {
        ownerId: station.ownerId,
        brandId: station.brandId,
        stationCode: station.stationCode,
      },
    );
    return this.findById(station.id);
  }

  async update(id: string, dto: UpdateStationDto): Promise<StationResponse> {
    const station = await this.stationsRepository.findOne({ where: { id } });

    if (!station) {
      throw new NotFoundException('Station not found');
    }

    if (dto.stationCode && dto.stationCode !== station.stationCode) {
      await this.ensureUniqueStationCode(dto.stationCode, id);
      station.stationCode = dto.stationCode;
    }

    if (dto.brandId && dto.brandId !== station.brandId) {
      await this.validateBrand(dto.brandId);
      station.brandId = dto.brandId;
    }

    if (dto.ownerId && dto.ownerId !== station.ownerId) {
      await this.validateOwner(dto.ownerId);
      station.ownerId = dto.ownerId;
    }

    if (dto.name !== undefined) {
      station.name = dto.name;
    }

    if (dto.rccm !== undefined) {
      station.rccm = dto.rccm || null;
    }

    if (dto.managerName !== undefined) {
      station.managerName = dto.managerName || null;
    }

    if (dto.address !== undefined) {
      station.address = dto.address || null;
    }

    if (dto.status !== undefined) {
      station.status = dto.status;
    }

    if (dto.kycStatus !== undefined) {
      station.kycStatus = dto.kycStatus;
    }

    await this.stationsRepository.save(station);
    return this.findById(station.id);
  }

  async activate(id: string): Promise<StationResponse> {
    return this.update(id, { status: AccountStatus.ACTIVE });
  }

  async suspend(id: string): Promise<StationResponse> {
    return this.update(id, { status: AccountStatus.SUSPENDED });
  }

  async getDashboard(stationId: string): Promise<StationDashboardResponse> {
    const station = await this.getStationWithBrandOrThrow(stationId);

    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const todayRaw = await this.transactionsRepository
      .createQueryBuilder('transaction')
      .select('COUNT(transaction.id)', 'transactionCount')
      .addSelect('COALESCE(SUM(transaction.liters), 0)', 'totalLiters')
      .addSelect('COALESCE(SUM(transaction.amount), 0)', 'totalAmount')
      .addSelect(
        'COALESCE(SUM(transaction.cashbackAmount), 0)',
        'totalCashbackAmount',
      )
      .where('transaction.stationId = :stationId', { stationId })
      .andWhere('transaction.status = :status', {
        status: TransactionStatus.CONFIRMED,
      })
      .andWhere('transaction.confirmedAt >= :startOfDay', { startOfDay })
      .andWhere('transaction.confirmedAt < :endOfDay', { endOfDay })
      .getRawOne<TransactionTotalsRaw>();

    const overallRaw = await this.transactionsRepository
      .createQueryBuilder('transaction')
      .select('COUNT(transaction.id)', 'transactionCount')
      .addSelect('COALESCE(SUM(transaction.liters), 0)', 'totalLiters')
      .addSelect('COALESCE(SUM(transaction.amount), 0)', 'totalAmount')
      .addSelect(
        'COALESCE(SUM(transaction.cashbackAmount), 0)',
        'totalCashbackAmount',
      )
      .where('transaction.stationId = :stationId', { stationId })
      .andWhere('transaction.status = :status', {
        status: TransactionStatus.CONFIRMED,
      })
      .getRawOne<TransactionTotalsRaw>();

    const recentTransactions = await this.findConfirmedTransactions(stationId, {
      limit: 10,
    });

    return {
      station: {
        id: station.id,
        name: station.name,
        stationCode: station.stationCode,
        status: station.status,
        brand: {
          id: station.brand.id,
          name: station.brand.name,
          code: station.brand.code,
          cashbackRatePerLiter: station.brand.cashbackRatePerLiter,
          isActive: station.brand.isActive,
        },
      },
      today: this.toDashboardTotals(todayRaw),
      overall: this.toDashboardTotals(overallRaw),
      recentTransactions: recentTransactions.map((transaction) =>
        this.toStationDashboardTransactionResponse(transaction),
      ),
    };
  }

  async getTodayTransactions(
    stationId: string,
  ): Promise<StationDashboardTransactionResponse[]> {
    await this.getStationWithBrandOrThrow(stationId);

    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const transactions = await this.findConfirmedTransactions(stationId, {
      startDate: startOfDay,
      endDate: endOfDay,
    });

    return transactions.map((transaction) =>
      this.toStationDashboardTransactionResponse(transaction),
    );
  }

  async getTransactions(
    stationId: string,
  ): Promise<StationDashboardTransactionResponse[]> {
    await this.getStationWithBrandOrThrow(stationId);

    const transactions = await this.findConfirmedTransactions(stationId);

    return transactions.map((transaction) =>
      this.toStationDashboardTransactionResponse(transaction),
    );
  }

  private async ensureUniqueStationCode(
    stationCode: string,
    exceptId?: string,
  ): Promise<void> {
    const qb = this.stationsRepository
      .createQueryBuilder('station')
      .where('station.stationCode = :stationCode', { stationCode });

    if (exceptId) {
      qb.andWhere('station.id != :exceptId', { exceptId });
    }

    const existingStation = await qb.getOne();

    if (existingStation) {
      throw new ConflictException('Station code already exists');
    }
  }

  private async generateUniqueStationCode(): Promise<string> {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    for (let i = 0; i < 5; i += 1) {
      let suffix = '';
      for (let j = 0; j < 6; j += 1) {
        suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
      }
      const candidate = `ST-${suffix}`;
      const existing = await this.stationsRepository.findOne({
        where: { stationCode: candidate },
      });
      if (!existing) {
        return candidate;
      }
    }
    throw new InternalServerErrorException(
      'Unable to generate station code. Please retry.',
    );
  }

  private async validateBrand(brandId: string): Promise<void> {
    const brand = await this.stationBrandsRepository.findOne({
      where: { id: brandId },
    });

    if (!brand) {
      throw new NotFoundException('Station brand not found');
    }
  }

  private async validateOwner(ownerId: string): Promise<void> {
    const owner = await this.usersService.findById(ownerId);

    if (!owner) {
      throw new NotFoundException('Station owner not found');
    }

    if (![UserRole.STATION_OWNER, UserRole.YELY_ADMIN].includes(owner.role)) {
      throw new BadRequestException('Owner role is not allowed');
    }
  }

  private toResponse(station: Station): StationResponse {
    return {
      id: station.id,
      name: station.name,
      stationCode: station.stationCode,
      ownerId: station.ownerId,
      rccm: station.rccm,
      managerName: station.managerName,
      address: station.address,
      status: station.status,
      kycStatus: station.kycStatus,
      brand: {
        id: station.brand.id,
        name: station.brand.name,
        code: station.brand.code,
        cashbackRatePerLiter: station.brand.cashbackRatePerLiter,
        isActive: station.brand.isActive,
      },
      owner: {
        id: station.owner.id,
        firstName: station.owner.firstName,
        lastName: station.owner.lastName,
        phone: station.owner.phone,
        role: station.owner.role,
        status: station.owner.status,
      },
      createdAt: station.createdAt,
      updatedAt: station.updatedAt,
    };
  }

  private async getStationWithBrandOrThrow(stationId: string): Promise<Station> {
    const station = await this.stationsRepository.findOne({
      where: { id: stationId },
      relations: { brand: true },
    });

    if (!station) {
      throw new NotFoundException('Station not found');
    }

    return station;
  }

  private async findConfirmedTransactions(
    stationId: string,
    options?: {
      startDate?: Date;
      endDate?: Date;
      limit?: number;
    },
  ): Promise<Transaction[]> {
    const qb = this.transactionsRepository
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.driver', 'driver')
      .leftJoinAndSelect('transaction.cashier', 'cashier')
      .where('transaction.stationId = :stationId', { stationId })
      .andWhere('transaction.status = :status', {
        status: TransactionStatus.CONFIRMED,
      })
      .orderBy('transaction.confirmedAt', 'DESC')
      .addOrderBy('transaction.createdAt', 'DESC');

    if (options?.startDate) {
      qb.andWhere('transaction.confirmedAt >= :startDate', {
        startDate: options.startDate,
      });
    }

    if (options?.endDate) {
      qb.andWhere('transaction.confirmedAt < :endDate', { endDate: options.endDate });
    }

    if (options?.limit) {
      qb.take(options.limit);
    }

    return qb.getMany();
  }

  private toStationDashboardTransactionResponse(
    transaction: Transaction,
  ): StationDashboardTransactionResponse {
    return {
      id: transaction.id,
      reference: transaction.reference,
      liters: transaction.liters,
      amount: transaction.amount,
      fuelType: transaction.fuelType,
      cashbackAmount: transaction.cashbackAmount,
      status: transaction.status,
      confirmedAt: transaction.confirmedAt,
      driver: {
        id: transaction.driver.id,
        firstName: transaction.driver.firstName,
        lastName: transaction.driver.lastName,
        phone: transaction.driver.phone,
      },
      cashier: {
        id: transaction.cashier.id,
        firstName: transaction.cashier.firstName,
        lastName: transaction.cashier.lastName,
        phone: transaction.cashier.phone,
        role: transaction.cashier.role,
      },
    };
  }

  private toDashboardTotals(raw?: TransactionTotalsRaw): StationDashboardTotals {
    return {
      transactionCount: this.toCount(raw?.transactionCount),
      totalLiters: this.toDecimal(raw?.totalLiters),
      totalAmount: this.toDecimal(raw?.totalAmount),
      totalCashbackAmount: this.toDecimal(raw?.totalCashbackAmount),
    };
  }

  private toCount(value?: string | null): number {
    if (!value) {
      return 0;
    }

    return Number(value);
  }

  private toDecimal(value?: string | null): string {
    return value ?? '0';
  }

  private async logAudit(
    action: AuditAction,
    actorUserId: string | null,
    entityType: string,
    entityId: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    try {
      await this.auditLogsRepository.save(
        this.auditLogsRepository.create({
          action,
          actorUserId,
          entityType,
          entityId,
          metadata: metadata ?? null,
          ipAddress: null,
          userAgent: null,
        }),
      );
    } catch {
      // Audit must not break business flow in foundation mode.
    }
  }
}
