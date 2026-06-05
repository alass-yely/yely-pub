import { ReferralBonusStatus } from '../../../common/enums/referral-bonus-status.enum';
export declare class DriverReferralBonusSummaryItemDto {
    driverId: string;
    firstName: string;
    lastName: string;
    phone: string;
    confirmedTransactionsCount: number;
    bonusStatus: ReferralBonusStatus;
    bonusAmount: number;
}
export declare class DriverReferralBonusSummaryResponseDto {
    totalReferralsCount: number;
    pendingReferralsCount: number;
    eligibleReferralsCount: number;
    pendingBonusAmount: number;
    availableBonusAmount: number;
    referrals: DriverReferralBonusSummaryItemDto[];
}
