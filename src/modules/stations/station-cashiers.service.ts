import * as argon2 from 'argon2';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { CurrentUser } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { normalizePhoneNumber } from '../../common/utils/phone.util';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
import { User } from '../users/entities/user.entity';
import { CreateStationCashierDto } from './dto/create-station-cashier.dto';
import { StationCashiersQueryDto } from './dto/station-cashiers-query.dto';
import { UpdateStationCashierAssignmentStatusDto } from './dto/update-station-cashier-assignment-status.dto';
import { StationStaffAssignment } from './entities/station-staff-assignment.entity';
import { Station } from './entities/station.entity';

export type StationCashierAssignmentResponse = {
  assignmentId: string;
  station: {
    id: string;
    name: string;
    stationCode: string;
  };
  user: {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: UserRole;
    status: AccountStatus;
  };
  isActive: boolean;
  createdAt: Date;
};

@Injectable()
export class StationCashiersService {
  constructor(
    @InjectRepository(Station)
    private readonly stationsRepository: Repository<Station>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(StationStaffAssignment)
    private readonly stationAssignmentsRepository: Repository<StationStaffAssignment>,
    private readonly dataSource: DataSource,
  ) {}

  async createStationCashier(
    currentUser: CurrentUser,
    stationId: string,
    dto: CreateStationCashierDto,
  ): Promise<StationCashierAssignmentResponse> {
    await this.assertCanManageStationStaff(currentUser, stationId);

    const normalizedPhone = normalizePhoneNumber(dto.phone);

    const existingUser = await this.usersRepository.findOne({
      where: { phone: normalizedPhone },
    });
    if (existingUser) {
      throw new ConflictException('Phone already exists');
    }

    const assignment = await this.dataSource.transaction(async (manager) => {
      const stationsRepository = manager.getRepository(Station);
      const usersRepository = manager.getRepository(User);
      const assignmentsRepository = manager.getRepository(StationStaffAssignment);

      await this.assertCanManageStationStaffTx(
        currentUser,
        stationId,
        stationsRepository,
        assignmentsRepository,
      );

      const duplicatePhone = await usersRepository.findOne({
        where: { phone: normalizedPhone },
      });
      if (duplicatePhone) {
        throw new ConflictException('Phone already exists');
      }

      const pinHash = await argon2.hash(dto.pin);
      const user = await usersRepository.save(
        usersRepository.create({
          firstName: dto.firstName.trim(),
          lastName: dto.lastName.trim(),
          phone: normalizedPhone,
          role: UserRole.CASHIER,
          status: AccountStatus.ACTIVE,
          pinHash,
          isPhoneVerified: true,
          qrCodeToken: null,
          referralCode: null,
          isTestAccount: false,
        }),
      );

      // TODO(prod): emit audit log once audit policy is finalized.
      const savedAssignment = await assignmentsRepository.save(
        assignmentsRepository.create({
          stationId,
          userId: user.id,
          isActive: true,
        }),
      );

      return assignmentsRepository.findOne({
        where: { id: savedAssignment.id },
        relations: { station: true, user: true },
      });
    });

    if (!assignment) {
      throw new NotFoundException('Station cashier assignment not found');
    }

    return this.toStationCashierAssignmentResponse(assignment);
  }

  async findStationCashiers(
    currentUser: CurrentUser,
    stationId: string,
    query: StationCashiersQueryDto,
  ): Promise<PaginatedResponse<StationCashierAssignmentResponse>> {
    await this.assertCanManageStationStaff(currentUser, stationId);

    const qb = this.stationAssignmentsRepository
      .createQueryBuilder('assignment')
      .leftJoinAndSelect('assignment.station', 'station')
      .leftJoinAndSelect('assignment.user', 'user')
      .where('assignment.stationId = :stationId', { stationId })
      .andWhere('user.role = :role', { role: UserRole.CASHIER })
      .orderBy('assignment.createdAt', 'DESC');

    if (!query.includeInactive) {
      qb.andWhere('assignment.isActive = :isActive', { isActive: true });
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    const [rows, totalItems] = await qb.getManyAndCount();

    return toPaginatedResponse(
      rows.map((row) => this.toStationCashierAssignmentResponse(row)),
      query.page,
      query.limit,
      totalItems,
    );
  }

  async updateStationCashierAssignmentStatus(
    currentUser: CurrentUser,
    stationId: string,
    assignmentId: string,
    dto: UpdateStationCashierAssignmentStatusDto,
  ): Promise<StationCashierAssignmentResponse> {
    await this.assertCanManageStationStaff(currentUser, stationId);

    const assignment = await this.stationAssignmentsRepository.findOne({
      where: { id: assignmentId, stationId },
      relations: { station: true, user: true },
    });

    if (!assignment || assignment.user.role !== UserRole.CASHIER) {
      throw new NotFoundException('Station cashier assignment not found');
    }

    // TODO(prod): emit audit log once audit policy is finalized.
    assignment.isActive = dto.isActive;
    const saved = await this.stationAssignmentsRepository.save(assignment);
    return this.toStationCashierAssignmentResponse(saved);
  }

  async assertCanManageStationStaff(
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
          stationId,
          userId: currentUser.id,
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

  private async assertCanManageStationStaffTx(
    currentUser: CurrentUser,
    stationId: string,
    stationsRepository: Repository<Station>,
    assignmentsRepository: Repository<StationStaffAssignment>,
  ): Promise<void> {
    if (currentUser.role === UserRole.STATION_OWNER) {
      const station = await stationsRepository.findOne({
        where: { id: stationId, ownerId: currentUser.id },
      });
      if (!station) {
        throw new NotFoundException('Station not found');
      }
      return;
    }

    if (currentUser.role === UserRole.STATION_MANAGER) {
      const assignment = await assignmentsRepository.findOne({
        where: {
          stationId,
          userId: currentUser.id,
          isActive: true,
        },
      });
      if (!assignment) {
        throw new NotFoundException('Station not found');
      }
      return;
    }

    throw new NotFoundException('Station not found');
  }

  private toStationCashierAssignmentResponse(
    assignment: StationStaffAssignment,
  ): StationCashierAssignmentResponse {
    return {
      assignmentId: assignment.id,
      station: {
        id: assignment.station.id,
        name: assignment.station.name,
        stationCode: assignment.station.stationCode,
      },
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
}
