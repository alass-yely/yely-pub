import { AppBaseEntity } from '../../../common/base/base.entity';
import { KycStatus } from '../../../common/enums/kyc-status.enum';
export declare class KycRecord extends AppBaseEntity {
    entityType: string;
    entityId: string;
    documentType: string;
    documentUrl: string;
    status: KycStatus;
    rejectionReason: string | null;
    reviewedById: string | null;
    reviewedAt: Date | null;
}
