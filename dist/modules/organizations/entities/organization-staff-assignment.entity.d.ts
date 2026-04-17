import { AppBaseEntity } from '../../../common/base/base.entity';
import { User } from '../../users/entities/user.entity';
import { Organization } from './organization.entity';
export declare class OrganizationStaffAssignment extends AppBaseEntity {
    userId: string;
    organizationId: string;
    isActive: boolean;
    user: User;
    organization: Organization;
}
