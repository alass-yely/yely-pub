import { Repository } from 'typeorm';
import { ListQueryDto } from '../../common/dto/list-query.dto';
import { AccountStatus } from '../../common/enums/account-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { AuditLog } from '../audit-logs/entities/audit-log.entity';
import { UsersService } from '../users/users.service';
import { CreateOrganizationLeadDto } from './dto/create-organization-lead.dto';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { OrganizationLead } from './entities/organization-lead.entity';
import { Organization } from './entities/organization.entity';
type OrganizationOwnerResponse = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: UserRole;
    status: AccountStatus;
};
export type OrganizationResponse = {
    id: string;
    name: string;
    affiliationCode: string;
    rccm: string | null;
    legalRepresentativeName: string | null;
    status: Organization['status'];
    kycStatus: Organization['kycStatus'];
    owner: OrganizationOwnerResponse;
    createdAt: Date;
    updatedAt: Date;
};
export type OrganizationLeadResponse = {
    organizationName: string;
    contactName: string;
    phone: string;
    email: string | null;
    fleetSize: number | null;
    status: 'RECEIVED';
};
export declare class OrganizationsService {
    private readonly organizationsRepository;
    private readonly organizationLeadsRepository;
    private readonly auditLogsRepository;
    private readonly usersService;
    constructor(organizationsRepository: Repository<Organization>, organizationLeadsRepository: Repository<OrganizationLead>, auditLogsRepository: Repository<AuditLog>, usersService: UsersService);
    findAll(query: ListQueryDto): Promise<PaginatedResponse<OrganizationResponse>>;
    findById(id: string): Promise<OrganizationResponse>;
    create(dto: CreateOrganizationDto): Promise<OrganizationResponse>;
    createLead(dto: CreateOrganizationLeadDto): Promise<OrganizationLeadResponse>;
    update(id: string, dto: UpdateOrganizationDto): Promise<OrganizationResponse>;
    activate(id: string): Promise<OrganizationResponse>;
    suspend(id: string): Promise<OrganizationResponse>;
    private ensureUniqueAffiliationCode;
    private validateOwner;
    private toResponse;
    private logAudit;
}
export {};
