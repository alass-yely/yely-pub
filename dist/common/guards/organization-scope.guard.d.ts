import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Repository } from 'typeorm';
import { OrganizationStaffAssignment } from '../../modules/organizations/entities/organization-staff-assignment.entity';
import { Organization } from '../../modules/organizations/entities/organization.entity';
export declare class OrganizationScopeGuard implements CanActivate {
    private readonly organizationsRepository;
    private readonly organizationAssignmentsRepository;
    constructor(organizationsRepository: Repository<Organization>, organizationAssignmentsRepository: Repository<OrganizationStaffAssignment>);
    canActivate(context: ExecutionContext): Promise<boolean>;
    private resolveOrganizationId;
}
