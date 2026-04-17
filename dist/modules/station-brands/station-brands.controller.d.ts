import { ListQueryDto } from '../../common/dto/list-query.dto';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateStationBrandDto } from './dto/create-station-brand.dto';
import { UpdateStationBrandDto } from './dto/update-station-brand.dto';
import { StationBrandResponse, StationBrandsService } from './station-brands.service';
export declare class StationBrandsController {
    private readonly stationBrandsService;
    constructor(stationBrandsService: StationBrandsService);
    findAll(query: ListQueryDto): Promise<PaginatedResponse<StationBrandResponse>>;
    findById(id: string): Promise<StationBrandResponse>;
    create(dto: CreateStationBrandDto): Promise<StationBrandResponse>;
    update(id: string, dto: UpdateStationBrandDto): Promise<StationBrandResponse>;
    activate(id: string): Promise<StationBrandResponse>;
    deactivate(id: string): Promise<StationBrandResponse>;
}
