import { DataSource, Repository } from 'typeorm';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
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
export declare class StationManagersService {
    private readonly stationsRepository;
    private readonly usersRepository;
    private readonly stationStaffAssignmentsRepository;
    private readonly dataSource;
    constructor(stationsRepository: Repository<Station>, usersRepository: Repository<User>, stationStaffAssignmentsRepository: Repository<StationStaffAssignment>, dataSource: DataSource);
    createStationManager(ownerId: string, stationId: string, dto: CreateStationManagerDto): Promise<StationManagerAssignmentResponse>;
    findStationManagers(ownerId: string, stationId: string, query: StationManagersQueryDto): Promise<PaginatedResponse<StationManagerAssignmentResponse>>;
    updateStationManagerAssignmentStatus(ownerId: string, stationId: string, assignmentId: string, dto: UpdateStationManagerAssignmentStatusDto): Promise<StationManagerAssignmentResponse>;
    private findOwnedStationOrFail;
    private toStationManagerAssignmentResponse;
}
