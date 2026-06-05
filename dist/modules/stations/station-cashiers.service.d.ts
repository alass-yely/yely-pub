import { DataSource, Repository } from 'typeorm';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { CurrentUser } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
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
export declare class StationCashiersService {
    private readonly stationsRepository;
    private readonly usersRepository;
    private readonly stationAssignmentsRepository;
    private readonly dataSource;
    constructor(stationsRepository: Repository<Station>, usersRepository: Repository<User>, stationAssignmentsRepository: Repository<StationStaffAssignment>, dataSource: DataSource);
    createStationCashier(currentUser: CurrentUser, stationId: string, dto: CreateStationCashierDto): Promise<StationCashierAssignmentResponse>;
    findStationCashiers(currentUser: CurrentUser, stationId: string, query: StationCashiersQueryDto): Promise<PaginatedResponse<StationCashierAssignmentResponse>>;
    updateStationCashierAssignmentStatus(currentUser: CurrentUser, stationId: string, assignmentId: string, dto: UpdateStationCashierAssignmentStatusDto): Promise<StationCashierAssignmentResponse>;
    assertCanManageStationStaff(currentUser: CurrentUser, stationId: string): Promise<Station>;
    private assertCanManageStationStaffTx;
    private toStationCashierAssignmentResponse;
}
