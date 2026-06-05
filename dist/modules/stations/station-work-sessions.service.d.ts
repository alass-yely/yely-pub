import { DataSource, Repository } from 'typeorm';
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
export declare class StationWorkSessionsService {
    private readonly workSessionsRepository;
    private readonly stationAssignmentsRepository;
    private readonly stationsRepository;
    private readonly pumpsRepository;
    private readonly usersRepository;
    private readonly dataSource;
    private static readonly STALE_SESSION_HOURS;
    constructor(workSessionsRepository: Repository<StationWorkSession>, stationAssignmentsRepository: Repository<StationStaffAssignment>, stationsRepository: Repository<Station>, pumpsRepository: Repository<Pump>, usersRepository: Repository<User>, dataSource: DataSource);
    startWorkSession(currentUser: CurrentUser, dto: StartStationWorkSessionDto): Promise<StationWorkSessionResponse>;
    getCurrentWorkSession(currentUser: CurrentUser): Promise<CurrentStationWorkSessionResponse>;
    findOpenSessionForCashierOrFail(cashierId: string): Promise<StationWorkSessionResponse>;
    closeWorkSession(currentUser: CurrentUser, sessionId: string): Promise<StationWorkSessionResponse>;
    private toWorkSessionResponse;
    private isUniqueViolation;
    private extractConstraintName;
    private isSessionStale;
}
export {};
