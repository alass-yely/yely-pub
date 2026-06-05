import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { UserRole } from '../../common/enums/user-role.enum';
import { CurrentUser } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { normalizePumpCode } from '../../common/utils/pump.util';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
import { CreatePumpDto } from './dto/create-pump.dto';
import { PumpsQueryDto } from './dto/pumps-query.dto';
import { UpdatePumpDto } from './dto/update-pump.dto';
import { UpdatePumpStatusDto } from './dto/update-pump-status.dto';
import { Pump } from './entities/pump.entity';
import { StationStaffAssignment } from './entities/station-staff-assignment.entity';
import { Station } from './entities/station.entity';

export type PumpResponse = {
  id: string;
  stationId: string;
  station: {
    id: string;
    name: string;
    stationCode: string;
  };
  label: string;
  pumpCode: string;
  fuelType: Pump['fuelType'];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class StationPumpsService {
  constructor(
    @InjectRepository(Pump)
    private readonly pumpsRepository: Repository<Pump>,
    @InjectRepository(Station)
    private readonly stationsRepository: Repository<Station>,
    @InjectRepository(StationStaffAssignment)
    private readonly stationAssignmentsRepository: Repository<StationStaffAssignment>,
  ) {}

  async createPump(
    currentUser: CurrentUser,
    stationId: string,
    dto: CreatePumpDto,
  ): Promise<PumpResponse> {
    const station = await this.assertCanManageStationPumps(currentUser, stationId);
    const normalizedPumpCode = normalizePumpCode(dto.pumpCode);

    const existing = await this.pumpsRepository.findOne({
      where: { stationId, pumpCode: normalizedPumpCode },
    });
    if (existing) {
      throw new ConflictException('Pump code already exists for this station');
    }

    try {
      // TODO(prod): emit audit log for pump lifecycle changes once audit policy is finalized.
      const pump = await this.pumpsRepository.save(
        this.pumpsRepository.create({
          stationId,
          label: dto.label,
          pumpCode: normalizedPumpCode,
          fuelType: dto.fuelType ?? null,
          isActive: true,
        }),
      );

      return this.toPumpResponse({ ...pump, station });
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException('Pump code already exists for this station');
      }
      throw error;
    }
  }

  async findPumps(
    currentUser: CurrentUser,
    stationId: string,
    query: PumpsQueryDto,
  ): Promise<PaginatedResponse<PumpResponse>> {
    await this.assertCanAccessStationPumps(currentUser, stationId);

    const qb = this.pumpsRepository
      .createQueryBuilder('pump')
      .leftJoinAndSelect('pump.station', 'station')
      .where('pump.stationId = :stationId', { stationId })
      .orderBy('pump.pumpCode', 'ASC')
      .addOrderBy('pump.createdAt', 'ASC');

    const includeInactive =
      currentUser.role === UserRole.CASHIER ? false : query.includeInactive;

    if (!includeInactive) {
      qb.andWhere('pump.isActive = :isActive', { isActive: true });
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    const [pumps, totalItems] = await qb.getManyAndCount();

    return toPaginatedResponse(
      pumps.map((pump) => this.toPumpResponse(pump)),
      query.page,
      query.limit,
      totalItems,
    );
  }

  async findPumpById(
    currentUser: CurrentUser,
    stationId: string,
    pumpId: string,
  ): Promise<PumpResponse> {
    const pump = await this.findScopedPumpOrFail(currentUser, stationId, pumpId);
    return this.toPumpResponse(pump);
  }

  async updatePump(
    currentUser: CurrentUser,
    stationId: string,
    pumpId: string,
    dto: UpdatePumpDto,
  ): Promise<PumpResponse> {
    const pump = await this.findScopedPumpOrFail(currentUser, stationId, pumpId);

    if (dto.pumpCode) {
      const normalizedPumpCode = normalizePumpCode(dto.pumpCode);

      if (normalizedPumpCode !== pump.pumpCode) {
        const duplicate = await this.pumpsRepository
          .createQueryBuilder('pump')
          .where('pump.stationId = :stationId', { stationId })
          .andWhere('pump.pumpCode = :pumpCode', { pumpCode: normalizedPumpCode })
          .andWhere('pump.id != :pumpId', { pumpId })
          .getOne();

        if (duplicate) {
          throw new ConflictException('Pump code already exists for this station');
        }

        pump.pumpCode = normalizedPumpCode;
      }
    }

    if (dto.label !== undefined) {
      pump.label = dto.label;
    }

    if (dto.fuelType !== undefined) {
      pump.fuelType = dto.fuelType;
    }

    try {
      // TODO(prod): emit audit log for pump lifecycle changes once audit policy is finalized.
      const saved = await this.pumpsRepository.save(pump);
      return this.toPumpResponse(saved);
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException('Pump code already exists for this station');
      }
      throw error;
    }
  }

  async updatePumpStatus(
    currentUser: CurrentUser,
    stationId: string,
    pumpId: string,
    dto: UpdatePumpStatusDto,
  ): Promise<PumpResponse> {
    const pump = await this.findScopedPumpOrFail(currentUser, stationId, pumpId);

    // TODO(prod): emit audit log for pump lifecycle changes once audit policy is finalized.
    pump.isActive = dto.isActive;
    const saved = await this.pumpsRepository.save(pump);
    return this.toPumpResponse(saved);
  }

  async assertCanManageStationPumps(
    currentUser: CurrentUser,
    stationId: string,
  ): Promise<Station> {
    if (currentUser.role === UserRole.STATION_OWNER) {
      const station = await this.stationsRepository.findOne({
        where: { id: stationId, ownerId: currentUser.id },
      });

      if (!station) {
        throw new NotFoundException('Station not found');
      }

      return station;
    }

    if (currentUser.role === UserRole.STATION_MANAGER) {
      const assignment = await this.stationAssignmentsRepository.findOne({
        where: {
          userId: currentUser.id,
          stationId,
          isActive: true,
        },
        relations: { station: true },
      });

      if (!assignment?.station) {
        throw new NotFoundException('Station not found');
      }

      return assignment.station;
    }

    throw new NotFoundException('Station not found');
  }

  async assertCanAccessStationPumps(
    currentUser: CurrentUser,
    stationId: string,
  ): Promise<Station> {
    if (
      currentUser.role === UserRole.STATION_OWNER ||
      currentUser.role === UserRole.STATION_MANAGER
    ) {
      return this.assertCanManageStationPumps(currentUser, stationId);
    }

    if (currentUser.role === UserRole.CASHIER) {
      const assignment = await this.stationAssignmentsRepository.findOne({
        where: {
          userId: currentUser.id,
          stationId,
          isActive: true,
        },
        relations: { station: true },
      });

      if (!assignment?.station) {
        throw new NotFoundException('Station not found');
      }

      return assignment.station;
    }

    throw new NotFoundException('Station not found');
  }

  async findScopedPumpOrFail(
    currentUser: CurrentUser,
    stationId: string,
    pumpId: string,
  ): Promise<Pump> {
    await this.assertCanManageStationPumps(currentUser, stationId);

    const pump = await this.pumpsRepository.findOne({
      where: { id: pumpId, stationId },
      relations: { station: true },
    });

    if (!pump) {
      throw new NotFoundException('Pump not found');
    }

    return pump;
  }

  private toPumpResponse(pump: Pump): PumpResponse {
    return {
      id: pump.id,
      stationId: pump.stationId,
      station: {
        id: pump.station.id,
        name: pump.station.name,
        stationCode: pump.station.stationCode,
      },
      label: pump.label,
      pumpCode: pump.pumpCode,
      fuelType: pump.fuelType,
      isActive: pump.isActive,
      createdAt: pump.createdAt,
      updatedAt: pump.updatedAt,
    };
  }

  private isUniqueViolation(error: unknown): boolean {
    return (
      error instanceof QueryFailedError &&
      (error as QueryFailedError & { driverError?: { code?: string } })
        .driverError?.code === '23505'
    );
  }
}
