import { Repository } from 'typeorm';
import { ListQueryDto } from '../../common/dto/list-query.dto';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateStationBrandDto } from './dto/create-station-brand.dto';
import { UpdateStationBrandDto } from './dto/update-station-brand.dto';
import { StationBrand } from './entities/station-brand.entity';
export type StationBrandResponse = {
    id: string;
    name: string;
    code: string;
    cashbackRatePerLiter: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
};
export declare class StationBrandsService {
    private readonly stationBrandsRepository;
    constructor(stationBrandsRepository: Repository<StationBrand>);
    findAll(query: ListQueryDto): Promise<PaginatedResponse<StationBrandResponse>>;
    findById(id: string): Promise<StationBrandResponse>;
    create(dto: CreateStationBrandDto): Promise<StationBrandResponse>;
    update(id: string, dto: UpdateStationBrandDto): Promise<StationBrandResponse>;
    activate(id: string): Promise<StationBrandResponse>;
    deactivate(id: string): Promise<StationBrandResponse>;
    private ensureUniqueNameAndCode;
    private buildUniqueWhere;
    private toResponse;
}
