import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import type { CurrentUser } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
import {
  CashbackService,
  DriverCashbackSummaryResponse,
} from '../cashback/cashback.service';
import {
  DriverReferralSummaryResponse,
  DriverAffiliationResponse,
  DriverReferralBonusSummaryResponse,
  NetworkService,
} from '../network/network.service';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { DriverTransactionsQueryDto } from './dto/driver-transactions-query.dto';

type DriverProfileSummary = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: User['role'];
  status: User['status'];
};

type TransactionStationSummary = {
  id: string;
  name: string;
  stationCode: string;
  brand: {
    id: string;
    name: string;
    code: string;
  };
};

export type DriverTransactionResponse = {
  id: string;
  reference: string;
  liters: string;
  amount: string;
  fuelType: Transaction['fuelType'];
  cashbackAmount: string;
  status: Transaction['status'];
  confirmedAt: Date | null;
  station: TransactionStationSummary;
};

export type DriverQrResponse = {
  driverId: string;
  qrCodeToken: string | null;
};

export type DriverDashboardResponse = {
  driver: DriverProfileSummary;
  qr: {
    token: string | null;
  };
  cashback: DriverCashbackSummaryResponse;
  recentTransactions: DriverTransactionResponse[];
};

export type DriverQrLookupResponse = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: User['role'];
  status: User['status'];
  qrCodeToken: string | null;
};

@Injectable()
export class DriversService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
    private readonly cashbackService: CashbackService,
    private readonly networkService: NetworkService,
  ) {}

  async getDashboard(
    currentUser: CurrentUser,
  ): Promise<DriverDashboardResponse> {
    // Dashboard MVP: profil + QR + résumé cashback + transactions récentes.
    this.ensureDriver(currentUser);

    const driver = await this.getDriverByIdOrThrow(currentUser.id);
    const cashback = await this.cashbackService.getDriverSummary(
      currentUser.id,
    );
    const recentTransactions = await this.getRecentTransactionsByDriverId(
      currentUser.id,
    );

    return {
      driver: this.toDriverProfile(driver),
      qr: { token: driver.qrCodeToken },
      cashback,
      recentTransactions,
    };
  }

  async getMyTransactions(
    currentUser: CurrentUser,
    query: DriverTransactionsQueryDto,
  ): Promise<PaginatedResponse<DriverTransactionResponse>> {
    // Historique chauffeur paginé, trié du plus récent au plus ancien.
    this.ensureDriver(currentUser);
    await this.getDriverByIdOrThrow(currentUser.id);

    return this.getPaginatedTransactionsByDriverId(currentUser.id, query);
  }

  async getMyCashbackSummary(
    currentUser: CurrentUser,
  ): Promise<DriverCashbackSummaryResponse> {
    // Le résumé cashback vient du ledger (CashbackService), pas des transactions.
    this.ensureDriver(currentUser);
    await this.getDriverByIdOrThrow(currentUser.id);

    return this.cashbackService.getDriverSummary(currentUser.id);
  }

  async getMyQr(currentUser: CurrentUser): Promise<DriverQrResponse> {
    this.ensureDriver(currentUser);
    const driver = await this.getActiveDriverByIdOrThrow(currentUser.id);

    return {
      driverId: driver.id,
      qrCodeToken: driver.qrCodeToken,
    };
  }

  async rotateMyQrToken(currentUser: CurrentUser): Promise<DriverQrResponse> {
    // Rotation manuelle: le nouveau token invalide implicitement l'ancien.
    this.ensureDriver(currentUser);
    const driver = await this.getActiveDriverByIdOrThrow(currentUser.id);

    driver.qrCodeToken = await this.generateUniqueQrCodeToken();
    const savedDriver = await this.usersRepository.save(driver);

    return {
      driverId: savedDriver.id,
      qrCodeToken: savedDriver.qrCodeToken,
    };
  }

  async resolveByQrToken(qrCodeToken: string): Promise<DriverQrLookupResponse> {
    // Résolution backend-ready du token QR vers un DRIVER actif uniquement.
    const normalizedToken = qrCodeToken.trim();
    if (normalizedToken.length === 0) {
      throw new BadRequestException('QR token is required');
    }

    const driver = await this.usersRepository.findOne({
      where: {
        qrCodeToken: normalizedToken,
        role: UserRole.DRIVER,
      },
    });

    if (!driver) {
      throw new NotFoundException('Driver not found for QR token');
    }

    if (driver.status !== AccountStatus.ACTIVE) {
      throw new ForbiddenException('Driver account is not active');
    }

    return {
      id: driver.id,
      firstName: driver.firstName,
      lastName: driver.lastName,
      phone: driver.phone,
      role: driver.role,
      status: driver.status,
      qrCodeToken: driver.qrCodeToken,
    };
  }

  async getMyAffiliation(
    currentUser: CurrentUser,
  ): Promise<DriverAffiliationResponse | null> {
    this.ensureDriver(currentUser);
    await this.getDriverByIdOrThrow(currentUser.id);

    return this.networkService.getActiveAffiliationForDriver(currentUser.id);
  }

  async getMyReferralSummary(
    currentUser: CurrentUser,
  ): Promise<DriverReferralSummaryResponse> {
    this.ensureDriver(currentUser);
    await this.getActiveDriverByIdOrThrow(currentUser.id);

    return this.networkService.getDriverReferralSummary(currentUser.id);
  }

  async getMyReferralBonusSummary(
    currentUser: CurrentUser,
  ): Promise<DriverReferralBonusSummaryResponse> {
    this.ensureDriver(currentUser);
    await this.getActiveDriverByIdOrThrow(currentUser.id);

    return this.networkService.getReferralBonusSummaryForDriver(currentUser.id);
  }

  private ensureDriver(currentUser: CurrentUser): void {
    if (currentUser.role !== UserRole.DRIVER) {
      throw new ForbiddenException('Only DRIVER role can access this resource');
    }
  }

  private async getDriverByIdOrThrow(driverId: string): Promise<User> {
    const driver = await this.usersRepository.findOne({
      where: { id: driverId },
    });

    if (!driver) {
      throw new NotFoundException('Driver not found');
    }

    if (driver.role !== UserRole.DRIVER) {
      throw new ForbiddenException('Only DRIVER role can access this resource');
    }

    return driver;
  }

  private async getActiveDriverByIdOrThrow(driverId: string): Promise<User> {
    const driver = await this.getDriverByIdOrThrow(driverId);

    if (driver.status !== AccountStatus.ACTIVE) {
      throw new ForbiddenException('Driver account is not active');
    }

    return driver;
  }

  private async generateUniqueQrCodeToken(): Promise<string> {
    // Boucle bornée anti-collision pour rester robuste sans sur-ingénierie.
    for (let i = 0; i < 10; i += 1) {
      const token = this.buildQrCodeTokenCandidate();
      const existing = await this.usersRepository.findOne({
        where: { qrCodeToken: token },
      });

      if (!existing) {
        return token;
      }
    }

    throw new BadRequestException('Unable to generate unique QR token');
  }

  private buildQrCodeTokenCandidate(): string {
    const randomPart = Math.random().toString(36).slice(2, 10).toUpperCase();
    return `DRVQR-${Date.now()}-${randomPart}`;
  }

  private async getRecentTransactionsByDriverId(
    driverId: string,
  ): Promise<DriverTransactionResponse[]> {
    // Bloc dashboard: limite volontaire à 10 éléments pour garder la réponse légère.
    const transactions = await this.transactionsRepository
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.station', 'station')
      .leftJoinAndSelect('station.brand', 'brand')
      .where('transaction.driverId = :driverId', { driverId })
      .orderBy('transaction.confirmedAt', 'DESC')
      .take(10)
      .getMany();

    return transactions.map((transaction) => this.toTransactionResponse(transaction));
  }

  private async getPaginatedTransactionsByDriverId(
    driverId: string,
    query: DriverTransactionsQueryDto,
  ): Promise<PaginatedResponse<DriverTransactionResponse>> {
    // Le filtre date s'appuie sur confirmedAt, avec fallback createdAt pour cohérence.
    const qb = this.transactionsRepository
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.station', 'station')
      .leftJoinAndSelect('station.brand', 'brand')
      .where('transaction.driverId = :driverId', { driverId })
      .orderBy('transaction.confirmedAt', 'DESC')
      .addOrderBy('transaction.createdAt', 'DESC');

    if (query.status) {
      qb.andWhere('transaction.status = :status', {
        status: query.status,
      });
    }

    if (query.dateFrom) {
      qb.andWhere(
        'COALESCE(transaction.confirmedAt, transaction.createdAt) >= :dateFrom',
        {
          dateFrom: this.startOfDay(query.dateFrom),
        },
      );
    }

    if (query.dateTo) {
      qb.andWhere(
        'COALESCE(transaction.confirmedAt, transaction.createdAt) <= :dateTo',
        {
          dateTo: this.endOfDay(query.dateTo),
        },
      );
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    const [transactions, totalItems] = await qb.getManyAndCount();
    const data = transactions.map((transaction) =>
      this.toTransactionResponse(transaction),
    );
    return toPaginatedResponse(data, query.page, query.limit, totalItems);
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

  private toDriverProfile(driver: User): DriverProfileSummary {
    return {
      id: driver.id,
      firstName: driver.firstName,
      lastName: driver.lastName,
      phone: driver.phone,
      role: driver.role,
      status: driver.status,
    };
  }

  private toTransactionResponse(
    transaction: Transaction,
  ): DriverTransactionResponse {
    return {
      id: transaction.id,
      reference: transaction.reference,
      liters: transaction.liters,
      amount: transaction.amount,
      fuelType: transaction.fuelType,
      cashbackAmount: transaction.cashbackAmount,
      status: transaction.status,
      confirmedAt: transaction.confirmedAt,
      station: {
        id: transaction.station.id,
        name: transaction.station.name,
        stationCode: transaction.station.stationCode,
        brand: {
          id: transaction.station.brand.id,
          name: transaction.station.brand.name,
          code: transaction.station.brand.code,
        },
      },
    };
  }
}
