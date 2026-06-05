import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryFailedError, Repository } from 'typeorm';
import { AuditAction } from '../../common/enums/audit-action.enum';
import { CashbackSource } from '../../common/enums/cashback-source.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { TransactionStatus } from '../../common/enums/transaction-status.enum';
import type { CurrentUser } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CashbackEntry } from '../cashback/entities/cashback-entry.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { Pump } from '../stations/entities/pump.entity';
import { StationWorkSessionStatus } from '../../common/enums/station-work-session-status.enum';
import { StationWorkSessionsService } from '../stations/station-work-sessions.service';
import { Station } from '../stations/entities/station.entity';
import { Transaction } from './entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionListQueryDto } from './dto/transaction-list-query.dto';

type UserSummary = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserRole;
  status: User['status'];
};

type OrganizationSummary = {
  id: string;
  name: string;
  affiliationCode: string;
  status: Organization['status'];
};

export type TransactionResponse = {
  id: string;
  reference: string;
  liters: string;
  amount: string;
  fuelType: Transaction['fuelType'];
  pumpPhotoUrl: string;
  cashbackRatePerLiter: string;
  cashbackAmount: string;
  status: TransactionStatus;
  confirmedAt: Date | null;
  driver: UserSummary;
  cashier: UserSummary;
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
  station: {
    id: string;
    name: string;
    stationCode: string;
    status: Station['status'];
    brand: {
      id: string;
      name: string;
      code: string;
      cashbackRatePerLiter: string;
      isActive: boolean;
    };
  };
  organization: OrganizationSummary | null;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Station)
    private readonly stationsRepository: Repository<Station>,
    @InjectRepository(Pump)
    private readonly pumpsRepository: Repository<Pump>,
    @InjectRepository(Organization)
    private readonly organizationsRepository: Repository<Organization>,
    private readonly auditLogsService: AuditLogsService,
    private readonly stationWorkSessionsService: StationWorkSessionsService,
    private readonly dataSource: DataSource,
  ) {}

  async create(
    dto: CreateTransactionDto,
    currentUser: CurrentUser,
  ): Promise<TransactionResponse> {
    // Seuls les opérateurs station autorisés peuvent créer une transaction.
    if (![UserRole.CASHIER, UserRole.STATION_MANAGER].includes(currentUser.role)) {
      throw new ForbiddenException('Operator role is not allowed');
    }

    if (!dto.pumpPhotoUrl || dto.pumpPhotoUrl.trim().length === 0) {
      throw new BadRequestException('Pump photo is required');
    }

    // Le chauffeur peut être fourni par id direct ou via token QR.
    const driver = await this.resolveDriver(dto);

    const operator = await this.usersRepository.findOne({
      where: { id: currentUser.id },
    });
    if (!operator) {
      throw new NotFoundException('Operator not found');
    }

    let resolvedStationId = dto.stationId;
    let resolvedPumpId: string | null = null;
    let resolvedWorkSessionId: string | null = null;
    let resolvedCashierId: string = operator.id;

    if (currentUser.role === UserRole.CASHIER) {
      const openSession =
        await this.stationWorkSessionsService.findOpenSessionForCashierOrFail(
          currentUser.id,
        );
      resolvedStationId = openSession.station.id;
      resolvedPumpId = openSession.pump.id;
      resolvedWorkSessionId = openSession.sessionId;
      resolvedCashierId = currentUser.id;
      // TODO(prod): add fraud/audit rule when transaction is created on stale session.
    } else if (!resolvedStationId) {
      throw new BadRequestException('stationId is required');
    }
    const stationIdForCreation = resolvedStationId as string;

    const station = await this.stationsRepository.findOne({
      where: { id: stationIdForCreation },
      relations: { brand: true },
    });
    if (!station) {
      throw new NotFoundException('Station not found');
    }
    if (station.status !== AccountStatus.ACTIVE) {
      throw new BadRequestException('Station must be active');
    }
    if (!station.brand) {
      throw new NotFoundException('Station brand not found');
    }

    if (currentUser.role === UserRole.CASHIER && resolvedPumpId) {
      const pump = await this.pumpsRepository.findOne({
        where: {
          id: resolvedPumpId,
          stationId: station.id,
          isActive: true,
        },
      });
      if (!pump) {
        throw new BadRequestException('Pump must be active');
      }
    }

    let organizationId: string | null = null;
    if (dto.organizationId) {
      const organization = await this.organizationsRepository.findOne({
        where: { id: dto.organizationId },
      });
      if (!organization) {
        throw new NotFoundException('Organization not found');
      }
      if (organization.status !== AccountStatus.ACTIVE) {
        throw new BadRequestException('Organization must be active');
      }
      organizationId = organization.id;
    }

    // Les valeurs cashback sont figées à la création depuis la marque de station.
    const cashbackRatePerLiter = station.brand.cashbackRatePerLiter;
    const liters = this.toFixedString(dto.liters, 3);
    const amount = this.toFixedString(dto.amount, 2);
    const cashbackAmount = this.multiplyDecimalStrings(liters, cashbackRatePerLiter, 2);

    const reference = await this.generateUniqueReference();

    const transaction = this.transactionsRepository.create({
      reference,
      driverId: driver.id,
      cashierId: resolvedCashierId,
      stationId: station.id,
      pumpId: resolvedPumpId,
      workSessionId: resolvedWorkSessionId,
      organizationId,
      fuelType: dto.fuelType,
      liters,
      amount,
      pumpPhotoUrl: dto.pumpPhotoUrl.trim(),
      cashbackRatePerLiter,
      cashbackAmount,
      status: TransactionStatus.CONFIRMED,
      confirmedAt: new Date(),
      isFlagged: false,
      cancellationReason: null,
      flagReason: null,
    });

    // Foundation V3: transaction confirmée immédiatement à la création.
    await this.dataSource.transaction(async (manager) => {
      const transactionsRepository = manager.getRepository(Transaction);
      const cashbackEntriesRepository = manager.getRepository(CashbackEntry);

      const savedTransaction = await transactionsRepository.save(transaction);

      // Une transaction CONFIRMED doit produire au plus une seule entrée cashback.
      const existingCashbackEntry = await cashbackEntriesRepository.findOne({
        where: { transactionId: savedTransaction.id },
      });

      if (!existingCashbackEntry) {
        try {
          await cashbackEntriesRepository.save(
            cashbackEntriesRepository.create({
              driverId: savedTransaction.driverId,
              stationId: savedTransaction.stationId,
              stationBrandId: station.brand.id,
              transactionId: savedTransaction.id,
              source: CashbackSource.TRANSACTION,
              liters: savedTransaction.liters,
              rate: savedTransaction.cashbackRatePerLiter,
              amount: savedTransaction.cashbackAmount,
            }),
          );
        } catch (error) {
          if (
            this.isUniqueViolation(error) &&
            this.extractConstraintName(error) ===
              'uq_cashback_entries_transaction_id'
          ) {
            return;
          }
          throw error;
        }
      }
    });
    await this.logAudit(
      AuditAction.TRANSACTION_CREATED,
      currentUser.id,
      'TRANSACTION',
      transaction.id,
      {
        reference: transaction.reference,
        stationId: transaction.stationId,
        driverId: transaction.driverId,
        pumpId: transaction.pumpId,
        workSessionId: transaction.workSessionId,
        cashierId: transaction.cashierId,
        amount: transaction.amount,
        liters: transaction.liters,
      },
    );
    await this.logAudit(
      AuditAction.TRANSACTION_CONFIRMED,
      currentUser.id,
      'TRANSACTION',
      transaction.id,
      {
        reference: transaction.reference,
        driverId: transaction.driverId,
        stationId: transaction.stationId,
        pumpId: transaction.pumpId,
        workSessionId: transaction.workSessionId,
        cashierId: transaction.cashierId,
        amount: transaction.amount,
        liters: transaction.liters,
        confirmedAt: transaction.confirmedAt?.toISOString() ?? null,
      },
    );
    return this.findById(transaction.id);
  }

  private async resolveDriver(dto: CreateTransactionDto): Promise<User> {
    // Règle MVP: au moins un identifiant chauffeur (id ou QR) est obligatoire.
    if (!dto.driverId && !dto.driverQrCodeToken) {
      throw new BadRequestException(
        'Either driverId or driverQrCodeToken is required',
      );
    }

    let driverById: User | null = null;
    if (dto.driverId) {
      driverById = await this.usersRepository.findOne({ where: { id: dto.driverId } });
      if (!driverById) {
        throw new NotFoundException('Driver not found');
      }
      if (driverById.role !== UserRole.DRIVER) {
        throw new BadRequestException('Provided driverId is not a driver');
      }
      if (driverById.status !== AccountStatus.ACTIVE) {
        throw new BadRequestException('Driver must be active');
      }
    }

    let driverByQr: User | null = null;
    if (dto.driverQrCodeToken) {
      const token = dto.driverQrCodeToken.trim();
      if (token.length === 0) {
        throw new BadRequestException('driverQrCodeToken must not be empty');
      }

      driverByQr = await this.usersRepository.findOne({
        where: {
          qrCodeToken: token,
          role: UserRole.DRIVER,
        },
      });

      if (!driverByQr) {
        throw new NotFoundException('Driver not found for QR token');
      }
      if (driverByQr.status !== AccountStatus.ACTIVE) {
        throw new BadRequestException('Driver must be active');
      }
    }

    // Si les deux sont fournis, ils doivent pointer vers le même chauffeur.
    if (driverById && driverByQr && driverById.id !== driverByQr.id) {
      throw new BadRequestException(
        'driverId and driverQrCodeToken do not match',
      );
    }

    const resolved = driverById ?? driverByQr;
    if (!resolved) {
      throw new BadRequestException(
        'Either driverId or driverQrCodeToken is required',
      );
    }

    return resolved;
  }

  async findAll(
    query: TransactionListQueryDto,
  ): Promise<PaginatedResponse<TransactionResponse>> {
    // Listage admin avec filtres simples + pagination offset.
    const qb = this.transactionsRepository
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.driver', 'driver')
      .leftJoinAndSelect('transaction.cashier', 'cashier')
      .leftJoinAndSelect('transaction.pump', 'pump')
      .leftJoinAndSelect('transaction.workSession', 'workSession')
      .leftJoinAndSelect('transaction.station', 'station')
      .leftJoinAndSelect('station.brand', 'brand')
      .leftJoinAndSelect('transaction.organization', 'organization')
      .orderBy('transaction.confirmedAt', 'DESC')
      .addOrderBy('transaction.createdAt', 'DESC');

    if (query.status) {
      qb.andWhere('transaction.status = :status', { status: query.status });
    }

    if (query.stationId) {
      qb.andWhere('transaction.stationId = :stationId', {
        stationId: query.stationId,
      });
    }

    if (query.driverId) {
      qb.andWhere('transaction.driverId = :driverId', {
        driverId: query.driverId,
      });
    }

    if (query.cashierId) {
      qb.andWhere('transaction.cashierId = :cashierId', {
        cashierId: query.cashierId,
      });
    }

    if (query.organizationId) {
      qb.andWhere('transaction.organizationId = :organizationId', {
        organizationId: query.organizationId,
      });
    }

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
    const data = transactions.map((transaction) => this.toResponse(transaction));

    return toPaginatedResponse(data, query.page, query.limit, totalItems);
  }

  private startOfDay(value: string): Date {
    // Fenêtre de filtre dateFrom: début de journée serveur.
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Invalid dateFrom value');
    }
    date.setHours(0, 0, 0, 0);
    return date;
  }

  private endOfDay(value: string): Date {
    // Fenêtre de filtre dateTo: fin de journée serveur.
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Invalid dateTo value');
    }
    date.setHours(23, 59, 59, 999);
    return date;
  }

  async findById(id: string): Promise<TransactionResponse> {
    const transaction = await this.transactionsRepository.findOne({
      where: { id },
      relations: {
        driver: true,
        cashier: true,
        pump: true,
        workSession: true,
        station: { brand: true },
        organization: true,
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return this.toResponse(transaction);
  }

  private async generateUniqueReference(): Promise<string> {
    // Génération bornée pour éviter une boucle infinie en cas de collisions.
    for (let i = 0; i < 5; i += 1) {
      const candidate = `TRX-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const exists = await this.transactionsRepository.findOne({
        where: { reference: candidate },
      });
      if (!exists) {
        return candidate;
      }
    }

    throw new BadRequestException('Unable to generate unique transaction reference');
  }

  private toFixedString(value: number, scale: number): string {
    return value.toFixed(scale);
  }

  private decimalToScaledInt(value: string, scale: number): bigint {
    // Conversion décimale -> entier scalé pour éviter les erreurs de float JS.
    const normalized = value.trim();
    const negative = normalized.startsWith('-');
    const unsigned = negative ? normalized.slice(1) : normalized;
    const [intPartRaw, fracPartRaw = ''] = unsigned.split('.');
    const intPart = intPartRaw || '0';
    const fracPart = (fracPartRaw + '0'.repeat(scale)).slice(0, scale);
    const combined = `${intPart}${fracPart}`.replace(/^0+(?=\d)/, '');
    const asBigInt = BigInt(combined || '0');

    return negative ? -asBigInt : asBigInt;
  }

  private scaledIntToDecimal(value: bigint, scale: number): string {
    const negative = value < 0n;
    const absolute = negative ? -value : value;
    const factor = 10n ** BigInt(scale);
    const integerPart = absolute / factor;
    const fractionPart = (absolute % factor).toString().padStart(scale, '0');
    const rendered = `${integerPart.toString()}.${fractionPart}`;

    return negative ? `-${rendered}` : rendered;
  }

  private divideAndRoundHalfUp(
    value: bigint,
    divisor: bigint,
    remainderScaleDrop: number,
  ): bigint {
    // Arrondi classique « half up » utilisé pour les montants business.
    const quotient = value / divisor;
    const remainder = value % divisor;
    const threshold = 5n * 10n ** BigInt(remainderScaleDrop - 1);
    const shouldRoundUp = remainder >= threshold;
    return shouldRoundUp ? quotient + 1n : quotient;
  }

  private multiplyDecimalStrings(
    a: string,
    b: string,
    resultScale: number,
  ): string {
    // Multiplication décimale déterministe basée sur BigInt.
    const aScale = a.includes('.') ? a.split('.')[1].length : 0;
    const bScale = b.includes('.') ? b.split('.')[1].length : 0;
    const totalScale = aScale + bScale;

    const aInt = this.decimalToScaledInt(a, aScale);
    const bInt = this.decimalToScaledInt(b, bScale);
    const product = aInt * bInt;

    if (totalScale === resultScale) {
      return this.scaledIntToDecimal(product, resultScale);
    }

    if (totalScale > resultScale) {
      const diff = totalScale - resultScale;
      const divisor = 10n ** BigInt(diff);
      const rounded = this.divideAndRoundHalfUp(product, divisor, diff);
      return this.scaledIntToDecimal(rounded, resultScale);
    }

    const multiplier = 10n ** BigInt(resultScale - totalScale);
    return this.scaledIntToDecimal(product * multiplier, resultScale);
  }

  private toResponse(transaction: Transaction): TransactionResponse {
    return {
      id: transaction.id,
      reference: transaction.reference,
      liters: transaction.liters,
      amount: transaction.amount,
      fuelType: transaction.fuelType,
      pumpPhotoUrl: transaction.pumpPhotoUrl,
      cashbackRatePerLiter: transaction.cashbackRatePerLiter,
      cashbackAmount: transaction.cashbackAmount,
      status: transaction.status,
      confirmedAt: transaction.confirmedAt,
      driver: {
        id: transaction.driver.id,
        firstName: transaction.driver.firstName,
        lastName: transaction.driver.lastName,
        phone: transaction.driver.phone,
        role: transaction.driver.role,
        status: transaction.driver.status,
      },
      cashier: {
        id: transaction.cashier.id,
        firstName: transaction.cashier.firstName,
        lastName: transaction.cashier.lastName,
        phone: transaction.cashier.phone,
        role: transaction.cashier.role,
        status: transaction.cashier.status,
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
      station: {
        id: transaction.station.id,
        name: transaction.station.name,
        stationCode: transaction.station.stationCode,
        status: transaction.station.status,
        brand: {
          id: transaction.station.brand.id,
          name: transaction.station.brand.name,
          code: transaction.station.brand.code,
          cashbackRatePerLiter: transaction.station.brand.cashbackRatePerLiter,
          isActive: transaction.station.brand.isActive,
        },
      },
      organization: transaction.organization
        ? {
            id: transaction.organization.id,
            name: transaction.organization.name,
            affiliationCode: transaction.organization.affiliationCode,
            status: transaction.organization.status,
          }
        : null,
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt,
    };
  }

  private async logAudit(
    action: AuditAction,
    actorUserId: string | null,
    entityType: string,
    entityId: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    try {
      await this.auditLogsService.createLog({
        action,
        actorUserId,
        entityType,
        entityId,
        metadata: metadata ?? null,
      });
    } catch {
      // Audit must not break business flow in foundation mode.
    }
  }

  private isUniqueViolation(error: unknown): boolean {
    return (
      error instanceof QueryFailedError &&
      (error as QueryFailedError & { driverError?: { code?: string } })
        .driverError?.code === '23505'
    );
  }

  private extractConstraintName(error: unknown): string | undefined {
    if (!(error instanceof QueryFailedError)) {
      return undefined;
    }

    return (error as QueryFailedError & { driverError?: { constraint?: string } })
      .driverError?.constraint;
  }
}
