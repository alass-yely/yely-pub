import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import {
  NetworkPublicAffiliationPreviewResponse,
  NetworkPublicReferralPreviewResponse,
  NetworkService,
} from './network.service';

@ApiTags('Network')
@Controller('public')
export class NetworkPublicController {
  constructor(private readonly networkService: NetworkService) {}

  @ApiOperation({ summary: 'Prévisualiser un code de parrainage (public)' })
  @ApiParam({ name: 'code', description: 'Code referral à valider' })
  @ApiOkResponse({ description: 'Prévisualisation referral retournée' })
  @Get('referrals/:code')
  previewReferral(
    @Param('code') code: string,
  ): Promise<NetworkPublicReferralPreviewResponse> {
    return this.networkService.previewReferralCode(code);
  }

  @ApiOperation({ summary: "Prévisualiser un code d'affiliation (public)" })
  @ApiParam({ name: 'code', description: 'Code affiliation à valider' })
  @ApiOkResponse({ description: 'Prévisualisation affiliation retournée' })
  @Get('affiliations/:code')
  previewAffiliation(
    @Param('code') code: string,
  ): Promise<NetworkPublicAffiliationPreviewResponse> {
    return this.networkService.previewAffiliationCode(code);
  }
}
