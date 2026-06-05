import { Repository } from 'typeorm';
import { CurrentUser } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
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
export declare class StationPumpsService {
    private readonly pumpsRepository;
    private readonly stationsRepository;
    private readonly stationAssignmentsRepository;
    constructor(pumpsRepository: Repository<Pump>, stationsRepository: Repository<Station>, stationAssignmentsRepository: Repository<StationStaffAssignment>);
    createPump(currentUser: CurrentUser, stationId: string, dto: CreatePumpDto): Promise<PumpResponse>;
    findPumps(currentUser: CurrentUser, stationId: string, query: PumpsQueryDto): Promise<PaginatedResponse<PumpResponse>>;
    findPumpById(currentUser: CurrentUser, stationId: string, pumpId: string): Promise<PumpResponse>;
    updatePump(currentUser: CurrentUser, stationId: string, pumpId: string, dto: UpdatePumpDto): Promise<PumpResponse>;
    updatePumpStatus(currentUser: CurrentUser, stationId: string, pumpId: string, dto: UpdatePumpStatusDto): Promise<PumpResponse>;
    assertCanManageStationPumps(currentUser: CurrentUser, stationId: string): Promise<Station>;
    assertCanAccessStationPumps(currentUser: CurrentUser, stationId: string): Promise<Station>;
    findScopedPumpOrFail(currentUser: CurrentUser, stationId: string, pumpId: string): Promise<Pump>;
    private toPumpResponse;
    private isUniqueViolation;
}
