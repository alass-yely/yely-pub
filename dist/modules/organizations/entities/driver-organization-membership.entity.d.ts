import { AppBaseEntity } from '../../../common/base/base.entity';
import { User } from '../../users/entities/user.entity';
import { Organization } from './organization.entity';
export declare class DriverOrganizationMembership extends AppBaseEntity {
    driverId: string;
    organizationId: string;
    isActive: boolean;
    approvedAt: Date | null;
    approvedById: string | null;
    driver: User;
    organization: Organization;
}
