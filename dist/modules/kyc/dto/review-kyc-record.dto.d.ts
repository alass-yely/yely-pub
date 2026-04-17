import { KycStatus } from '../../../common/enums/kyc-status.enum';
export declare class ReviewKycRecordDto {
    status: KycStatus.APPROVED | KycStatus.REJECTED;
    rejectionReason?: string;
    reviewedById?: string;
}
