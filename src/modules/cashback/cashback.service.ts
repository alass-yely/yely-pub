import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CashbackSource } from '../../common/enums/cashback-source.enum';
import { TransactionStatus } from '../../common/enums/transaction-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
import { StationBrand } from '../station-brands/entities/station-brand.entity';
import { Station } from '../stations/entities/station.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { CreateCashbackEntryDto } from './dto/create-cashback-entry.dto';
import { CashbackListQueryDto } from './dto/cashback-list-query.dto';
import { CashbackEntry } from './entities/cashback-entry.entity';

type UserSummary = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: User['role'];
  status: User['status'];
};

type StationSummary = {
  id: string;
  name: string;
  stationCode: string;
  status: Station['status'];
};

type StationBrandSummary = {
  id: string;
  name: string;
  code: string;
  cashbackRatePerLiter: string;
  isActive: boolean;
};

type AggregateByBrand = {
  stationBrandId: string;
  stationBrandName: string;
  stationBrandCode: string;
  totalCashbackAmount: string;
  totalLiters: string;
  entryCount: number;
};

export type CashbackEntryResponse = {
  id: string;
  source: CashbackSource;
  liters: string;
  rate: string;
  amount: string;
  transactionId: string;
  driver: UserSummary;
  station: StationSummary;
  stationBrand: StationBrandSummary;
  createdAt: Date;
  updatedAt: Date;
};

export type DriverCashbackSummaryResponse = {
  driverId: string;
  totalCashbackAmount: string;
  totalLiters: string;
  entryCount: number;
  byBrand: AggregateByBrand[];
};

export type BrandCashbackSummaryResponse = {
  stationBrandId: string;
  stationBrandName: string;
  stationBrandCode: string;
  totalCashbackAmount: string;
  totalLiters: string;
  entryCount: number;
};

export type StationCashbackSummaryResponse = {
  stationId: string;
  stationName: string;
  stationCode: string;
  totalCashbackAmount: string;
  totalLiters: string;
  entryCount: number;
};

type TotalsRaw = {
  totalCashbackAmount: string | null;
  totalLiters: string | null;
  entryCount: string | null;
};

type DriverByBrandRaw = {
  stationBrandId: string;
  stationBrandName: string;
  stationBrandCode: string;
  totalCashbackAmount: string | null;
  totalLiters: string | null;
  entryCount: string | null;
};

@Injectable()
export class CashbackService {
  constructor(
    @InjectRepository(CashbackEntry)
    private readonly cashbackEntriesRepository: Repository<CashbackEntry>,
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
    @InjectRepository(StationBrand)
    private readonly stationBrandsRepository: Repository<StationBrand>,
    @InjectRepository(Station)
    private readonly stationsRepository: Repository<Station>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async createFromTransaction(
    dto: CreateCashbackEntryDto,
  ): Promise<CashbackEntryResponse> {
    // Source de vérité: une entrée cashback dérive d'une transaction confirmée.
    const transaction = await this.transactionsRepository.findOne({
      where: { id: dto.transactionId },
      relations: {
        driver: true,
        station: { brand: true },
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    if (transaction.status !== TransactionStatus.CONFIRMED) {
      throw new BadRequestException(
        'Transaction is not eligible for cashback ledger creation',
      );
    }

    if (!transaction.driverId) {
      throw new BadRequestException(
        'Transaction driver is required for cashback ledger creation',
      );
    }

    if (!transaction.stationId) {
      throw new BadRequestException(
        'Transaction station is required for cashback ledger creation',
      );
    }

    if (!transaction.cashbackRatePerLiter) {
      throw new BadRequestException(
        'Transaction cashback rate is required for cashback ledger creation',
      );
    }

    if (!transaction.cashbackAmount) {
      throw new BadRequestException(
        'Transaction cashback amount is required for cashback ledger creation',
      );
    }

    if (!transaction.station || !transaction.station.brand) {
      throw new NotFoundException('Station brand not found');
    }

    // Protection applicative anti-doublon (renforcée aussi en base via unique).
    const alreadyExists = await this.cashbackEntriesRepository.findOne({
      where: { transactionId: transaction.id },
    });
    if (alreadyExists) {
      throw new ConflictException(
        'Cashback ledger entry already exists for this transaction',
      );
    }

    // On reprend strictement les valeurs figées de la transaction (pas de recalcul).
    const cashbackEntry = this.cashbackEntriesRepository.create({
      driverId: transaction.driverId,
      stationId: transaction.stationId,
      stationBrandId: transaction.station.brand.id,
      transactionId: transaction.id,
      source: CashbackSource.TRANSACTION,
      liters: transaction.liters,
      rate: transaction.cashbackRatePerLiter,
      amount: transaction.cashbackAmount,
    });

    await this.cashbackEntriesRepository.save(cashbackEntry);
    return this.findById(cashbackEntry.id);
  }

  async findAll(
    query: CashbackListQueryDto,
  ): Promise<PaginatedResponse<CashbackEntryResponse>> {
    // Listage admin paginé avec filtres simples par dimensions métier.
    const qb = this.cashbackEntriesRepository
      .createQueryBuilder('entry')
      .leftJoinAndSelect('entry.driver', 'driver')
      .leftJoinAndSelect('entry.station', 'station')
      .leftJoinAndSelect('entry.stationBrand', 'stationBrand')
      .orderBy('entry.createdAt', 'DESC');

    if (query.driverId) {
      qb.andWhere('entry.driverId = :driverId', { driverId: query.driverId });
    }

    if (query.stationId) {
      qb.andWhere('entry.stationId = :stationId', {
        stationId: query.stationId,
      });
    }

    if (query.stationBrandId) {
      qb.andWhere('entry.stationBrandId = :stationBrandId', {
        stationBrandId: query.stationBrandId,
      });
    }

    if (query.transactionId) {
      qb.andWhere('entry.transactionId = :transactionId', {
        transactionId: query.transactionId,
      });
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    const [entries, totalItems] = await qb.getManyAndCount();
    const data = entries.map((entry) => this.toEntryResponse(entry));

    return toPaginatedResponse(data, query.page, query.limit, totalItems);
  }

  async findById(id: string): Promise<CashbackEntryResponse> {
    const entry = await this.cashbackEntriesRepository.findOne({
      where: { id },
      relations: {
        driver: true,
        station: true,
        stationBrand: true,
      },
    });

    if (!entry) {
      throw new NotFoundException('Cashback entry not found');
    }

    return this.toEntryResponse(entry);
  }

  async getDriverSummary(
    driverId: string,
  ): Promise<DriverCashbackSummaryResponse> {
    // Agrégation ledger par chauffeur + ventilation par marque.
    const driver = await this.usersRepository.findOne({
      where: { id: driverId },
    });
    if (!driver) {
      throw new NotFoundException('Driver not found');
    }
    if (driver.role !== UserRole.DRIVER) {
      throw new BadRequestException('Provided driverId is not a driver');
    }

    const totals = await this.cashbackEntriesRepository
      .createQueryBuilder('entry')
      .select('COALESCE(SUM(entry.amount), 0)', 'totalCashbackAmount')
      .addSelect('COALESCE(SUM(entry.liters), 0)', 'totalLiters')
      .addSelect('COUNT(entry.id)', 'entryCount')
      .where('entry.driverId = :driverId', { driverId })
      .getRawOne<TotalsRaw>();

    const byBrand = await this.cashbackEntriesRepository
      .createQueryBuilder('entry')
      .innerJoin('entry.stationBrand', 'stationBrand')
      .select('entry.stationBrandId', 'stationBrandId')
      .addSelect('stationBrand.name', 'stationBrandName')
      .addSelect('stationBrand.code', 'stationBrandCode')
      .addSelect('COALESCE(SUM(entry.amount), 0)', 'totalCashbackAmount')
      .addSelect('COALESCE(SUM(entry.liters), 0)', 'totalLiters')
      .addSelect('COUNT(entry.id)', 'entryCount')
      .where('entry.driverId = :driverId', { driverId })
      .groupBy('entry.stationBrandId')
      .addGroupBy('stationBrand.name')
      .addGroupBy('stationBrand.code')
      .orderBy('stationBrand.name', 'ASC')
      .getRawMany<DriverByBrandRaw>();

    return {
      driverId,
      totalCashbackAmount: this.normalizeDecimal(totals?.totalCashbackAmount),
      totalLiters: this.normalizeDecimal(totals?.totalLiters),
      entryCount: this.normalizeCount(totals?.entryCount),
      byBrand: byBrand.map((brandRow) => ({
        stationBrandId: brandRow.stationBrandId,
        stationBrandName: brandRow.stationBrandName,
        stationBrandCode: brandRow.stationBrandCode,
        totalCashbackAmount: this.normalizeDecimal(
          brandRow.totalCashbackAmount,
        ),
        totalLiters: this.normalizeDecimal(brandRow.totalLiters),
        entryCount: this.normalizeCount(brandRow.entryCount),
      })),
    };
  }

  async getBrandSummary(
    stationBrandId: string,
  ): Promise<BrandCashbackSummaryResponse> {
    // Agrégation ledger par marque.
    const stationBrand = await this.stationBrandsRepository.findOne({
      where: { id: stationBrandId },
    });
    if (!stationBrand) {
      throw new NotFoundException('Station brand not found');
    }

    const totals = await this.cashbackEntriesRepository
      .createQueryBuilder('entry')
      .select('COALESCE(SUM(entry.amount), 0)', 'totalCashbackAmount')
      .addSelect('COALESCE(SUM(entry.liters), 0)', 'totalLiters')
      .addSelect('COUNT(entry.id)', 'entryCount')
      .where('entry.stationBrandId = :stationBrandId', { stationBrandId })
      .getRawOne<TotalsRaw>();

    return {
      stationBrandId: stationBrand.id,
      stationBrandName: stationBrand.name,
      stationBrandCode: stationBrand.code,
      totalCashbackAmount: this.normalizeDecimal(totals?.totalCashbackAmount),
      totalLiters: this.normalizeDecimal(totals?.totalLiters),
      entryCount: this.normalizeCount(totals?.entryCount),
    };
  }

  async getStationSummary(
    stationId: string,
  ): Promise<StationCashbackSummaryResponse> {
    // Agrégation ledger par station.
    const station = await this.stationsRepository.findOne({
      where: { id: stationId },
    });
    if (!station) {
      throw new NotFoundException('Station not found');
    }

    const totals = await this.cashbackEntriesRepository
      .createQueryBuilder('entry')
      .select('COALESCE(SUM(entry.amount), 0)', 'totalCashbackAmount')
      .addSelect('COALESCE(SUM(entry.liters), 0)', 'totalLiters')
      .addSelect('COUNT(entry.id)', 'entryCount')
      .where('entry.stationId = :stationId', { stationId })
      .getRawOne<TotalsRaw>();

    return {
      stationId: station.id,
      stationName: station.name,
      stationCode: station.stationCode,
      totalCashbackAmount: this.normalizeDecimal(totals?.totalCashbackAmount),
      totalLiters: this.normalizeDecimal(totals?.totalLiters),
      entryCount: this.normalizeCount(totals?.entryCount),
    };
  }

  private normalizeDecimal(value: string | null | undefined): string {
    // Uniformise les agrégats SQL null en "0" pour simplifier la consommation front.
    return value ?? '0';
  }

  private normalizeCount(value: string | null | undefined): number {
    if (!value) {
      return 0;
    }
    return Number(value);
  }

  private toEntryResponse(entry: CashbackEntry): CashbackEntryResponse {
    return {
      id: entry.id,
      source: entry.source,
      liters: entry.liters,
      rate: entry.rate,
      amount: entry.amount,
      transactionId: entry.transactionId,
      driver: {
        id: entry.driver.id,
        firstName: entry.driver.firstName,
        lastName: entry.driver.lastName,
        phone: entry.driver.phone,
        role: entry.driver.role,
        status: entry.driver.status,
      },
      station: {
        id: entry.station.id,
        name: entry.station.name,
        stationCode: entry.station.stationCode,
        status: entry.station.status,
      },
      stationBrand: {
        id: entry.stationBrand.id,
        name: entry.stationBrand.name,
        code: entry.stationBrand.code,
        cashbackRatePerLiter: entry.stationBrand.cashbackRatePerLiter,
        isActive: entry.stationBrand.isActive,
      },
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
    };
  }
}
