import { ApiProperty } from '@nestjs/swagger';
import { ReferralBonusStatus } from '../../../common/enums/referral-bonus-status.enum';

export class DriverReferralBonusSummaryItemDto {
  @ApiProperty({ format: 'uuid' })
  driverId: string;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty()
  phone: string;

  @ApiProperty()
  confirmedTransactionsCount: number;

  @ApiProperty({ enum: ReferralBonusStatus })
  bonusStatus: ReferralBonusStatus;

  @ApiProperty({
    description: 'Montant unitaire du bonus par filleul en FCFA.',
    example: 500,
  })
  bonusAmount: number;
}

export class DriverReferralBonusSummaryResponseDto {
  @ApiProperty()
  totalReferralsCount: number;

  @ApiProperty()
  pendingReferralsCount: number;

  @ApiProperty()
  eligibleReferralsCount: number;

  @ApiProperty({ example: 1000 })
  pendingBonusAmount: number;

  @ApiProperty({ example: 1500 })
  availableBonusAmount: number;

  @ApiProperty({ type: DriverReferralBonusSummaryItemDto, isArray: true })
  referrals: DriverReferralBonusSummaryItemDto[];
}
