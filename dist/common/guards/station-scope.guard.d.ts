import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Repository } from 'typeorm';
import { StationStaffAssignment } from '../../modules/stations/entities/station-staff-assignment.entity';
import { Station } from '../../modules/stations/entities/station.entity';
export declare class StationScopeGuard implements CanActivate {
    private readonly stationsRepository;
    private readonly stationAssignmentsRepository;
    constructor(stationsRepository: Repository<Station>, stationAssignmentsRepository: Repository<StationStaffAssignment>);
    canActivate(context: ExecutionContext): Promise<boolean>;
    private resolveStationId;
}
