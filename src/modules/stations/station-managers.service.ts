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
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { normalizePhoneNumber } from '../../common/utils/phone.util';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
import { User } from '../users/entities/user.entity';
import { CreateStationManagerDto } from './dto/create-station-manager.dto';
import { StationManagersQueryDto } from './dto/station-managers-query.dto';
import { UpdateStationManagerAssignmentStatusDto } from './dto/update-station-manager-assignment-status.dto';
import { StationStaffAssignment } from './entities/station-staff-assignment.entity';
import { Station } from './entities/station.entity';

export type StationManagerAssignmentResponse = {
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
export class StationManagersService {
  constructor(
    @InjectRepository(Station)
    private readonly stationsRepository: Repository<Station>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(StationStaffAssignment)
    private readonly stationStaffAssignmentsRepository: Repository<StationStaffAssignment>,
    private readonly dataSource: DataSource,
  ) {}

  async createStationManager(
    ownerId: string,
    stationId: string,
    dto: CreateStationManagerDto,
  ): Promise<StationManagerAssignmentResponse> {
    await this.findOwnedStationOrFail(ownerId, stationId);
    const normalizedPhone = normalizePhoneNumber(dto.phone);

    // Pre-check UX: retourne rapidement 409 avant d'entrer en transaction.
    const existingUser = await this.usersRepository.findOne({
      where: { phone: normalizedPhone },
    });
    if (existingUser) {
      throw new ConflictException('Phone already exists');
    }

    const assignmentWithRelations = await this.dataSource.transaction(
      async (manager) => {
        const stationsRepository = manager.getRepository(Station);
        const usersRepository = manager.getRepository(User);
        const assignmentsRepository =
          manager.getRepository(StationStaffAssignment);

        const ownedStation = await stationsRepository.findOne({
          where: { id: stationId, ownerId },
        });
        if (!ownedStation) {
          throw new NotFoundException('Station not found');
        }

        const duplicateUser = await usersRepository.findOne({
          where: { phone: normalizedPhone },
        });
        if (duplicateUser) {
          throw new ConflictException('Phone already exists');
        }

        const pinHash = await argon2.hash(dto.pin);
        const user = await usersRepository.save(
          usersRepository.create({
            firstName: dto.firstName.trim(),
            lastName: dto.lastName.trim(),
            phone: normalizedPhone,
            pinHash,
            role: UserRole.STATION_MANAGER,
            status: AccountStatus.ACTIVE,
            isPhoneVerified: true,
            qrCodeToken: null,
            referralCode: null,
            isTestAccount: false,
          }),
        );

        const assignment = await assignmentsRepository.save(
          assignmentsRepository.create({
            stationId: ownedStation.id,
            userId: user.id,
            isActive: true,
          }),
        );

        return assignmentsRepository.findOne({
          where: { id: assignment.id },
          relations: { station: true, user: true },
        });
      },
    );

    if (!assignmentWithRelations) {
      throw new NotFoundException('Station manager assignment not found');
    }

    return this.toStationManagerAssignmentResponse(assignmentWithRelations);
  }

  async findStationManagers(
    ownerId: string,
    stationId: string,
    query: StationManagersQueryDto,
  ): Promise<PaginatedResponse<StationManagerAssignmentResponse>> {
    await this.findOwnedStationOrFail(ownerId, stationId);

    const qb = this.stationStaffAssignmentsRepository
      .createQueryBuilder('assignment')
      .leftJoinAndSelect('assignment.station', 'station')
      .leftJoinAndSelect('assignment.user', 'user')
      .where('assignment.stationId = :stationId', { stationId })
      .andWhere('user.role = :role', { role: UserRole.STATION_MANAGER })
      .orderBy('assignment.createdAt', 'DESC');

    if (!query.includeInactive) {
      qb.andWhere('assignment.isActive = :isActive', { isActive: true });
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    const [assignments, totalItems] = await qb.getManyAndCount();

    return toPaginatedResponse(
      assignments.map((assignment) =>
        this.toStationManagerAssignmentResponse(assignment),
      ),
      query.page,
      query.limit,
      totalItems,
    );
  }

  async updateStationManagerAssignmentStatus(
    ownerId: string,
    stationId: string,
    assignmentId: string,
    dto: UpdateStationManagerAssignmentStatusDto,
  ): Promise<StationManagerAssignmentResponse> {
    await this.findOwnedStationOrFail(ownerId, stationId);

    const assignment = await this.stationStaffAssignmentsRepository.findOne({
      where: { id: assignmentId, stationId },
      relations: { station: true, user: true },
    });

    if (!assignment || assignment.user.role !== UserRole.STATION_MANAGER) {
      throw new NotFoundException('Station manager assignment not found');
    }

    // Important métier: User.status reste global au compte.
    // assignment.isActive contrôle l'accès effectif à la station.
    assignment.isActive = dto.isActive;
    const savedAssignment = await this.stationStaffAssignmentsRepository.save(
      assignment,
    );

    return this.toStationManagerAssignmentResponse(savedAssignment);
  }

  private async findOwnedStationOrFail(
    ownerId: string,
    stationId: string,
  ): Promise<Station> {
    const station = await this.stationsRepository.findOne({
      where: { id: stationId, ownerId },
    });

    if (!station) {
      throw new NotFoundException('Station not found');
    }

    return station;
  }

  private toStationManagerAssignmentResponse(
    assignment: StationStaffAssignment,
  ): StationManagerAssignmentResponse {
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
