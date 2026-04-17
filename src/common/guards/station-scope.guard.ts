import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../enums/user-role.enum';
import type { CurrentUser } from '../interfaces/current-user.interface';
import { StationStaffAssignment } from '../../modules/stations/entities/station-staff-assignment.entity';
import { Station } from '../../modules/stations/entities/station.entity';

@Injectable()
export class StationScopeGuard implements CanActivate {
  constructor(
    @InjectRepository(Station)
    private readonly stationsRepository: Repository<Station>,
    @InjectRepository(StationStaffAssignment)
    private readonly stationAssignmentsRepository: Repository<StationStaffAssignment>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{
      user?: CurrentUser;
      params?: Record<string, string | undefined>;
    }>();
    const user = request.user;

    if (!user) {
      return true;
    }

    if (user.role === UserRole.YELY_ADMIN) {
      return true;
    }

    const stationId = this.resolveStationId(request.params);
    if (!stationId) {
      throw new ForbiddenException('Station scope parameter is missing');
    }

    const station = await this.stationsRepository.findOne({
      where: { id: stationId },
    });
    if (!station) {
      throw new NotFoundException('Station not found');
    }

    if (user.role === UserRole.STATION_OWNER) {
      if (station.ownerId === user.id) {
        return true;
      }
      throw new ForbiddenException('Out of station scope');
    }

    if ([UserRole.STATION_MANAGER, UserRole.CASHIER].includes(user.role)) {
      const assignment = await this.stationAssignmentsRepository.findOne({
        where: {
          userId: user.id,
          stationId,
          isActive: true,
        },
      });

      if (assignment) {
        return true;
      }

      throw new ForbiddenException('Out of station scope');
    }

    throw new ForbiddenException('Role is not allowed for station scope');
  }

  private resolveStationId(
    params?: Record<string, string | undefined>,
  ): string | null {
    if (!params) {
      return null;
    }

    return params.stationId ?? params.id ?? null;
  }
}
