import { UserRole } from '../../common/enums/user-role.enum';
import { AssignOrganizationStaffDto } from './dto/assign-organization-staff.dto';
import { AssignStationStaffDto } from './dto/assign-station-staff.dto';
import { StaffService } from './staff.service';
export declare class StaffController {
    private readonly staffService;
    constructor(staffService: StaffService);
    listStationAssignments(stationId?: string): Promise<{
        id: string;
        isActive: boolean;
        station: {
            id: string;
            name: string;
            stationCode: string;
            status: import("../stations/entities/station.entity").Station["status"];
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
    }[]>;
    assignUserToStation(dto: AssignStationStaffDto): Promise<{
        id: string;
        isActive: boolean;
        station: {
            id: string;
            name: string;
            stationCode: string;
            status: import("../stations/entities/station.entity").Station["status"];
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
    }>;
    activateStationAssignment(id: string): Promise<{
        id: string;
        isActive: boolean;
        station: {
            id: string;
            name: string;
            stationCode: string;
            status: import("../stations/entities/station.entity").Station["status"];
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
    }>;
    deactivateStationAssignment(id: string): Promise<{
        id: string;
        isActive: boolean;
        station: {
            id: string;
            name: string;
            stationCode: string;
            status: import("../stations/entities/station.entity").Station["status"];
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
    }>;
    listOrganizationAssignments(organizationId?: string): Promise<{
        id: string;
        isActive: boolean;
        organization: {
            id: string;
            name: string;
            affiliationCode: string;
            status: import("../organizations/entities/organization.entity").Organization["status"];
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
    }[]>;
    assignUserToOrganization(dto: AssignOrganizationStaffDto): Promise<{
        id: string;
        isActive: boolean;
        organization: {
            id: string;
            name: string;
            affiliationCode: string;
            status: import("../organizations/entities/organization.entity").Organization["status"];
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
    }>;
    activateOrganizationAssignment(id: string): Promise<{
        id: string;
        isActive: boolean;
        organization: {
            id: string;
            name: string;
            affiliationCode: string;
            status: import("../organizations/entities/organization.entity").Organization["status"];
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
    }>;
    deactivateOrganizationAssignment(id: string): Promise<{
        id: string;
        isActive: boolean;
        organization: {
            id: string;
            name: string;
            affiliationCode: string;
            status: import("../organizations/entities/organization.entity").Organization["status"];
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
    }>;
}
