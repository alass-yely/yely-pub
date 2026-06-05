import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { StartStationWorkSessionDto } from './dto/start-station-work-session.dto';
import { StationWorkSessionResponse, StationWorkSessionsService } from './station-work-sessions.service';
export declare class StationWorkSessionsController {
    private readonly stationWorkSessionsService;
    constructor(stationWorkSessionsService: StationWorkSessionsService);
    startWorkSession(currentUser: CurrentUserInterface, dto: StartStationWorkSessionDto): Promise<StationWorkSessionResponse>;
    getCurrentWorkSession(currentUser: CurrentUserInterface): Promise<{
        session: StationWorkSessionResponse | null;
        mustSelectPump: boolean;
    }>;
    closeWorkSession(currentUser: CurrentUserInterface, sessionId: string): Promise<StationWorkSessionResponse>;
}
