import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../../common/enums/user-role.enum';
import { Organization } from '../organizations/entities/organization.entity';
import { OrganizationStaffAssignment } from '../organizations/entities/organization-staff-assignment.entity';
import { Station } from '../stations/entities/station.entity';
import { StationStaffAssignment } from '../stations/entities/station-staff-assignment.entity';
import { UsersService } from '../users/users.service';
import { AssignOrganizationStaffDto } from './dto/assign-organization-staff.dto';
import { AssignStationStaffDto } from './dto/assign-station-staff.dto';

type StationAssignmentResponse = {
  id: string;
  isActive: boolean;
  station: {
    id: string;
    name: string;
    stationCode: string;
    status: Station['status'];
  };
  user: {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: UserRole;
    status: string;
  };
  createdAt: Date;
  updatedAt: Date;
};

type OrganizationAssignmentResponse = {
  id: string;
  isActive: boolean;
  organization: {
    id: string;
    name: string;
    affiliationCode: string;
    status: Organization['status'];
  };
  user: {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: UserRole;
    status: string;
  };
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class StaffService {
  constructor(
    @InjectRepository(StationStaffAssignment)
    private readonly stationAssignmentsRepository: Repository<StationStaffAssignment>,
    @InjectRepository(OrganizationStaffAssignment)
    private readonly organizationAssignmentsRepository: Repository<OrganizationStaffAssignment>,
    @InjectRepository(Station)
    private readonly stationsRepository: Repository<Station>,
    @InjectRepository(Organization)
    private readonly organizationsRepository: Repository<Organization>,
    private readonly usersService: UsersService,
  ) {}

  async assignUserToStation(
    dto: AssignStationStaffDto,
  ): Promise<StationAssignmentResponse> {
    const user = await this.usersService.findById(dto.userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (![UserRole.CASHIER, UserRole.STATION_MANAGER].includes(user.role)) {
      throw new BadRequestException(
        'User role is not allowed for station assignment',
      );
    }

    const station = await this.stationsRepository.findOne({
      where: { id: dto.stationId },
    });

    if (!station) {
      throw new NotFoundException('Station not found');
    }

    const existingAssignment = await this.stationAssignmentsRepository.findOne({
      where: { userId: dto.userId, stationId: dto.stationId },
      relations: { station: true, user: true },
    });

    if (existingAssignment) {
      if (existingAssignment.isActive) {
        throw new ConflictException('Station assignment already exists');
      }

      existingAssignment.isActive = true;
      const reactivated =
        await this.stationAssignmentsRepository.save(existingAssignment);
      return this.toStationAssignmentResponse(reactivated);
    }

    const assignment = this.stationAssignmentsRepository.create({
      userId: dto.userId,
      stationId: dto.stationId,
      isActive: true,
    });
    await this.stationAssignmentsRepository.save(assignment);

    const saved = await this.stationAssignmentsRepository.findOne({
      where: { id: assignment.id },
      relations: { station: true, user: true },
    });

    if (!saved) {
      throw new NotFoundException('Station assignment not found');
    }

    return this.toStationAssignmentResponse(saved);
  }

  async assignUserToOrganization(
    dto: AssignOrganizationStaffDto,
  ): Promise<OrganizationAssignmentResponse> {
    const user = await this.usersService.findById(dto.userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== UserRole.ORG_MANAGER) {
      throw new BadRequestException(
        'User role is not allowed for organization assignment',
      );
    }

    const organization = await this.organizationsRepository.findOne({
      where: { id: dto.organizationId },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    const existingAssignment =
      await this.organizationAssignmentsRepository.findOne({
        where: { userId: dto.userId, organizationId: dto.organizationId },
        relations: { organization: true, user: true },
      });

    if (existingAssignment) {
      if (existingAssignment.isActive) {
        throw new ConflictException('Organization assignment already exists');
      }

      existingAssignment.isActive = true;
      const reactivated =
        await this.organizationAssignmentsRepository.save(existingAssignment);
      return this.toOrganizationAssignmentResponse(reactivated);
    }

    const assignment = this.organizationAssignmentsRepository.create({
      userId: dto.userId,
      organizationId: dto.organizationId,
      isActive: true,
    });
    await this.organizationAssignmentsRepository.save(assignment);

    const saved = await this.organizationAssignmentsRepository.findOne({
      where: { id: assignment.id },
      relations: { organization: true, user: true },
    });

    if (!saved) {
      throw new NotFoundException('Organization assignment not found');
    }

    return this.toOrganizationAssignmentResponse(saved);
  }

  async listStationAssignments(
    stationId?: string,
  ): Promise<StationAssignmentResponse[]> {
    const where = stationId ? { stationId } : {};
    const assignments = await this.stationAssignmentsRepository.find({
      where,
      relations: { station: true, user: true },
      order: { createdAt: 'DESC' },
    });

    return assignments.map((assignment) =>
      this.toStationAssignmentResponse(assignment),
    );
  }

  async listOrganizationAssignments(
    organizationId?: string,
  ): Promise<OrganizationAssignmentResponse[]> {
    const where = organizationId ? { organizationId } : {};
    const assignments = await this.organizationAssignmentsRepository.find({
      where,
      relations: { organization: true, user: true },
      order: { createdAt: 'DESC' },
    });

    return assignments.map((assignment) =>
      this.toOrganizationAssignmentResponse(assignment),
    );
  }

  async activateStationAssignment(
    id: string,
  ): Promise<StationAssignmentResponse> {
    return this.setStationAssignmentActive(id, true);
  }

  async deactivateStationAssignment(
    id: string,
  ): Promise<StationAssignmentResponse> {
    return this.setStationAssignmentActive(id, false);
  }

  async activateOrganizationAssignment(
    id: string,
  ): Promise<OrganizationAssignmentResponse> {
    return this.setOrganizationAssignmentActive(id, true);
  }

  async deactivateOrganizationAssignment(
    id: string,
  ): Promise<OrganizationAssignmentResponse> {
    return this.setOrganizationAssignmentActive(id, false);
  }

  private async setStationAssignmentActive(
    id: string,
    isActive: boolean,
  ): Promise<StationAssignmentResponse> {
    const assignment = await this.stationAssignmentsRepository.findOne({
      where: { id },
      relations: { station: true, user: true },
    });

    if (!assignment) {
      throw new NotFoundException('Station assignment not found');
    }

    assignment.isActive = isActive;
    const saved = await this.stationAssignmentsRepository.save(assignment);
    return this.toStationAssignmentResponse(saved);
  }

  private async setOrganizationAssignmentActive(
    id: string,
    isActive: boolean,
  ): Promise<OrganizationAssignmentResponse> {
    const assignment = await this.organizationAssignmentsRepository.findOne({
      where: { id },
      relations: { organization: true, user: true },
    });

    if (!assignment) {
      throw new NotFoundException('Organization assignment not found');
    }

    assignment.isActive = isActive;
    const saved = await this.organizationAssignmentsRepository.save(assignment);
    return this.toOrganizationAssignmentResponse(saved);
  }

  private toStationAssignmentResponse(
    assignment: StationStaffAssignment,
  ): StationAssignmentResponse {
    return {
      id: assignment.id,
      isActive: assignment.isActive,
      station: {
        id: assignment.station.id,
        name: assignment.station.name,
        stationCode: assignment.station.stationCode,
        status: assignment.station.status,
      },
      user: {
        id: assignment.user.id,
        firstName: assignment.user.firstName,
        lastName: assignment.user.lastName,
        phone: assignment.user.phone,
        role: assignment.user.role,
        status: assignment.user.status,
      },
      createdAt: assignment.createdAt,
      updatedAt: assignment.updatedAt,
    };
  }

  private toOrganizationAssignmentResponse(
    assignment: OrganizationStaffAssignment,
  ): OrganizationAssignmentResponse {
    return {
      id: assignment.id,
      isActive: assignment.isActive,
      organization: {
        id: assignment.organization.id,
        name: assignment.organization.name,
        affiliationCode: assignment.organization.affiliationCode,
        status: assignment.organization.status,
      },
      user: {
        id: assignment.user.id,
        firstName: assignment.user.firstName,
        lastName: assignment.user.lastName,
        phone: assignment.user.phone,
        role: assignment.user.role,
        status: assignment.user.status,
      },
      createdAt: assignment.createdAt,
      updatedAt: assignment.updatedAt,
    };
  }
}
