import { AppBaseEntity } from '../../../common/base/base.entity';
export declare class OrganizationLead extends AppBaseEntity {
    organizationName: string;
    contactName: string;
    phone: string;
    email: string | null;
    fleetSize: number | null;
    status: string;
}
