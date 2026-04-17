import { CreateOrganizationLeadDto } from './dto/create-organization-lead.dto';
import { OrganizationLeadResponse, OrganizationsService } from './organizations.service';
export declare class OrganizationsPublicController {
    private readonly organizationsService;
    constructor(organizationsService: OrganizationsService);
    createOrganizationLead(dto: CreateOrganizationLeadDto): Promise<OrganizationLeadResponse>;
}
