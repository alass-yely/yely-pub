import { Repository } from 'typeorm';
import { UserRole } from '../../common/enums/user-role.enum';
import { Organization } from '../organizations/entities/organization.entity';
import { OrganizationStaffAssignment } from '../organizations/entities/organization-staff-assignment.entity';
import { Station } from '../stations/entities/station.entity';
import { StationStaffAssignment } from '../stations/entities/station-staff-assignment.entity';
import { UsersService } from '../users/users.service';
import { AssignOrganizationStaffDto } from './dto/assign-organization-staff.dto';
import { AssignStationStaffDto } from './dto/assign-station-staff.dto';
type StationAssignmentResponse = {
    id: string;
    isActive: boolean;
    station: {
        id: string;
        name: string;
        stationCode: string;
        status: Station['status'];
    };
    user: {
        id: string;
        firstName: string;
        lastName: string;
        phone: string;
        role: UserRole;
        status: string;
    };
    createdAt: Date;
    updatedAt: Date;
};
type OrganizationAssignmentResponse = {
    id: string;
    isActive: boolean;
    organization: {
        id: string;
        name: string;
        affiliationCode: string;
        status: Organization['status'];
    };
    user: {
        id: string;
        firstName: string;
        lastName: string;
        phone: string;
        role: UserRole;
        status: string;
    };
    createdAt: Date;
    updatedAt: Date;
};
export declare class StaffService {
    private readonly stationAssignmentsRepository;
    private readonly organizationAssignmentsRepository;
    private readonly stationsRepository;
    private readonly organizationsRepository;
    private readonly usersService;
    constructor(stationAssignmentsRepository: Repository<StationStaffAssignment>, organizationAssignmentsRepository: Repository<OrganizationStaffAssignment>, stationsRepository: Repository<Station>, organizationsRepository: Repository<Organization>, usersService: UsersService);
    assignUserToStation(dto: AssignStationStaffDto): Promise<StationAssignmentResponse>;
    assignUserToOrganization(dto: AssignOrganizationStaffDto): Promise<OrganizationAssignmentResponse>;
    listStationAssignments(stationId?: string): Promise<StationAssignmentResponse[]>;
    listOrganizationAssignments(organizationId?: string): Promise<OrganizationAssignmentResponse[]>;
    activateStationAssignment(id: string): Promise<StationAssignmentResponse>;
    deactivateStationAssignment(id: string): Promise<StationAssignmentResponse>;
    activateOrganizationAssignment(id: string): Promise<OrganizationAssignmentResponse>;
    deactivateOrganizationAssignment(id: string): Promise<OrganizationAssignmentResponse>;
    private setStationAssignmentActive;
    private setOrganizationAssignmentActive;
    private toStationAssignmentResponse;
    private toOrganizationAssignmentResponse;
}
export {};
