import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { CreateOrganizationManagerDto } from './dto/create-organization-manager.dto';
import { OrganizationMePaginationQueryDto } from './dto/organization-me-pagination-query.dto';
import { UpdateOrganizationMeProfileDto } from './dto/update-organization-me-profile.dto';
import { OrganizationMeDashboardDriversResponse, OrganizationMeDashboardOverviewResponse, OrganizationMeDashboardStaffResponse, OrganizationMeManagerResponse, OrganizationMeProfileResponse, OrganizationDashboardService } from './organization-dashboard.service';
export declare class OrganizationsMeController {
    private readonly organizationDashboardService;
    constructor(organizationDashboardService: OrganizationDashboardService);
    getDashboardOverview(user: CurrentUserInterface): Promise<OrganizationMeDashboardOverviewResponse>;
    getDashboardDrivers(user: CurrentUserInterface, query: OrganizationMePaginationQueryDto): Promise<OrganizationMeDashboardDriversResponse>;
    getDashboardStaff(user: CurrentUserInterface, query: OrganizationMePaginationQueryDto): Promise<OrganizationMeDashboardStaffResponse>;
    getMeProfile(user: CurrentUserInterface): Promise<OrganizationMeProfileResponse>;
    updateMeProfile(user: CurrentUserInterface, dto: UpdateOrganizationMeProfileDto): Promise<OrganizationMeProfileResponse>;
    createManager(user: CurrentUserInterface, dto: CreateOrganizationManagerDto): Promise<OrganizationMeManagerResponse>;
}
