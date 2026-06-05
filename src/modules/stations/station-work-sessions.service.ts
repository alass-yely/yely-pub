import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryFailedError, Repository } from 'typeorm';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { StationWorkSessionStatus } from '../../common/enums/station-work-session-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { CurrentUser } from '../../common/interfaces/current-user.interface';
import { StartStationWorkSessionDto } from './dto/start-station-work-session.dto';
import { Pump } from './entities/pump.entity';
import { StationStaffAssignment } from './entities/station-staff-assignment.entity';
import { StationWorkSession } from './entities/station-work-session.entity';
import { Station } from './entities/station.entity';
import { User } from '../users/entities/user.entity';

export type StationWorkSessionResponse = {
  sessionId: string;
  status: StationWorkSessionStatus;
  openedAt: Date;
  closedAt: Date | null;
  isStale?: boolean;
  station: {
    id: string;
    name: string;
    stationCode: string;
  };
  pump: {
    id: string;
    label: string;
    pumpCode: string;
    fuelType: Pump['fuelType'];
  };
  user: {
    id: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    status: AccountStatus;
  };
};

type CurrentStationWorkSessionResponse = {
  session: StationWorkSessionResponse | null;
  mustSelectPump: boolean;
};

@Injectable()
export class StationWorkSessionsService {
  private static readonly STALE_SESSION_HOURS = 18;

  constructor(
    @InjectRepository(StationWorkSession)
    private readonly workSessionsRepository: Repository<StationWorkSession>,
    @InjectRepository(StationStaffAssignment)
    private readonly stationAssignmentsRepository: Repository<StationStaffAssignment>,
    @InjectRepository(Station)
    private readonly stationsRepository: Repository<Station>,
    @InjectRepository(Pump)
    private readonly pumpsRepository: Repository<Pump>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly dataSource: DataSource,
  ) {}

  async startWorkSession(
    currentUser: CurrentUser,
    dto: StartStationWorkSessionDto,
  ): Promise<StationWorkSessionResponse> {
    if (currentUser.role !== UserRole.CASHIER) {
      throw new NotFoundException('Active assignment not found');
    }

    const workSession = await this.dataSource.transaction(async (manager) => {
      const usersRepository = manager.getRepository(User);
      const assignmentsRepository = manager.getRepository(StationStaffAssignment);
      const stationsRepository = manager.getRepository(Station);
      const pumpsRepository = manager.getRepository(Pump);
      const workSessionsRepository = manager.getRepository(StationWorkSession);

      const cashier = await usersRepository.findOne({ where: { id: currentUser.id } });
      if (!cashier || cashier.status !== AccountStatus.ACTIVE) {
        throw new NotFoundException('Active assignment not found');
      }

      const activeAssignment = await assignmentsRepository.findOne({
        where: {
          userId: currentUser.id,
          stationId: dto.stationId,
          isActive: true,
        },
      });
      if (!activeAssignment) {
        throw new NotFoundException('Active assignment not found');
      }

      const station = await stationsRepository.findOne({
        where: { id: dto.stationId },
      });
      if (!station || station.status !== AccountStatus.ACTIVE) {
        throw new NotFoundException('Active assignment not found');
      }

      const pump = await pumpsRepository.findOne({
        where: {
          id: dto.pumpId,
          stationId: dto.stationId,
          isActive: true,
        },
      });
      if (!pump) {
        throw new NotFoundException('Active assignment not found');
      }

      const openSession = await workSessionsRepository.findOne({
        where: {
          userId: currentUser.id,
          status: StationWorkSessionStatus.OPEN,
        },
      });
      if (openSession) {
        throw new ConflictException('Cashier already has an open work session');
      }

      const openPumpSession = await workSessionsRepository.findOne({
        where: {
          pumpId: dto.pumpId,
          status: StationWorkSessionStatus.OPEN,
        },
      });
      if (openPumpSession) {
        throw new ConflictException('Pump already has an open work session');
      }

      try {
        // TODO(prod): emit audit log once audit policy is finalized.
        const created = await workSessionsRepository.save(
          workSessionsRepository.create({
            stationId: dto.stationId,
            pumpId: dto.pumpId,
            userId: currentUser.id,
            status: StationWorkSessionStatus.OPEN,
            openedAt: new Date(),
            closedAt: null,
          }),
        );

        return workSessionsRepository.findOne({
          where: { id: created.id },
          relations: { station: true, pump: true, user: true },
        });
      } catch (error) {
        if (this.isUniqueViolation(error)) {
          const constraint = this.extractConstraintName(error);
          if (constraint === 'uq_station_work_sessions_open_by_user') {
            throw new ConflictException(
              'Cashier already has an open work session',
            );
          }
          if (constraint === 'uq_station_work_sessions_open_pump') {
            throw new ConflictException('Pump already has an open work session');
          }
          throw new ConflictException('Open work session conflict');
        }
        throw error;
      }
    });

    if (!workSession) {
      throw new NotFoundException('Work session not found');
    }

    return this.toWorkSessionResponse(workSession);
  }

  async getCurrentWorkSession(
    currentUser: CurrentUser,
  ): Promise<CurrentStationWorkSessionResponse> {
    if (currentUser.role !== UserRole.CASHIER) {
      return { session: null, mustSelectPump: true };
    }

    const session = await this.workSessionsRepository.findOne({
      where: {
        userId: currentUser.id,
        status: StationWorkSessionStatus.OPEN,
      },
      relations: { station: true, pump: true, user: true },
      order: { openedAt: 'DESC' },
    });

    return {
      session: session ? this.toWorkSessionResponse(session) : null,
      mustSelectPump: !session,
    };
  }

  async findOpenSessionForCashierOrFail(
    cashierId: string,
  ): Promise<StationWorkSessionResponse> {
    const session = await this.workSessionsRepository.findOne({
      where: {
        userId: cashierId,
        status: StationWorkSessionStatus.OPEN,
      },
      relations: { station: true, pump: true, user: true },
      order: { openedAt: 'DESC' },
    });

    if (!session || session.user.role !== UserRole.CASHIER) {
      throw new NotFoundException('No open work session found for cashier');
    }

    return this.toWorkSessionResponse(session);
  }

  async closeWorkSession(
    currentUser: CurrentUser,
    sessionId: string,
  ): Promise<StationWorkSessionResponse> {
    if (currentUser.role !== UserRole.CASHIER) {
      throw new NotFoundException('Work session not found');
    }

    const session = await this.workSessionsRepository.findOne({
      where: { id: sessionId, userId: currentUser.id },
      relations: { station: true, pump: true, user: true },
    });

    if (!session) {
      throw new NotFoundException('Work session not found');
    }

    if (session.status !== StationWorkSessionStatus.OPEN) {
      throw new ConflictException('Work session is not open');
    }

    // TODO(prod): emit audit log once audit policy is finalized.
    session.status = StationWorkSessionStatus.CLOSED;
    session.closedAt = new Date();
    const saved = await this.workSessionsRepository.save(session);

    return this.toWorkSessionResponse(saved);
  }

  private toWorkSessionResponse(
    session: StationWorkSession,
  ): StationWorkSessionResponse {
    return {
      sessionId: session.id,
      status: session.status,
      openedAt: session.openedAt,
      closedAt: session.closedAt,
      isStale: this.isSessionStale(session.openedAt),
      station: {
        id: session.station.id,
        name: session.station.name,
        stationCode: session.station.stationCode,
      },
      pump: {
        id: session.pump.id,
        label: session.pump.label,
        pumpCode: session.pump.pumpCode,
        fuelType: session.pump.fuelType,
      },
      user: {
        id: session.user.id,
        firstName: session.user.firstName,
        lastName: session.user.lastName,
        role: session.user.role,
        status: session.user.status,
      },
    };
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

  private isSessionStale(openedAt: Date): boolean {
    // Session remains OPEN for now; stale flag is informational for runtime ops.
    const staleThresholdMs =
      StationWorkSessionsService.STALE_SESSION_HOURS * 60 * 60 * 1000;
    return Date.now() - openedAt.getTime() > staleThresholdMs;
  }
}
