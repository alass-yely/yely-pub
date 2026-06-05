import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreatePumpDto } from './dto/create-pump.dto';
import { PumpsQueryDto } from './dto/pumps-query.dto';
import { UpdatePumpDto } from './dto/update-pump.dto';
import { UpdatePumpStatusDto } from './dto/update-pump-status.dto';
import { PumpResponse, StationPumpsService } from './station-pumps.service';
export declare class StationPumpsController {
    private readonly stationPumpsService;
    constructor(stationPumpsService: StationPumpsService);
    createPump(currentUser: CurrentUserInterface, stationId: string, dto: CreatePumpDto): Promise<PumpResponse>;
    findPumps(currentUser: CurrentUserInterface, stationId: string, query: PumpsQueryDto): Promise<PaginatedResponse<PumpResponse>>;
    findPumpById(currentUser: CurrentUserInterface, stationId: string, pumpId: string): Promise<PumpResponse>;
    updatePump(currentUser: CurrentUserInterface, stationId: string, pumpId: string, dto: UpdatePumpDto): Promise<PumpResponse>;
    updatePumpStatus(currentUser: CurrentUserInterface, stationId: string, pumpId: string, dto: UpdatePumpStatusDto): Promise<PumpResponse>;
}
