import { ListQueryDto } from '../../common/dto/list-query.dto';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { OrganizationResponse, OrganizationsService } from './organizations.service';
export declare class OrganizationsController {
    private readonly organizationsService;
    constructor(organizationsService: OrganizationsService);
    findAll(query: ListQueryDto): Promise<PaginatedResponse<OrganizationResponse>>;
    findById(id: string): Promise<OrganizationResponse>;
    create(dto: CreateOrganizationDto): Promise<OrganizationResponse>;
    update(id: string, dto: UpdateOrganizationDto): Promise<OrganizationResponse>;
    activate(id: string): Promise<OrganizationResponse>;
    suspend(id: string): Promise<OrganizationResponse>;
}
