import { Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser as CurrentUserDecorator } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import type { CurrentUser } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import {
  DriverDashboardResponse,
  DriversService,
  DriverTransactionResponse,
} from './drivers.service';
import { DriverCashbackSummaryResponse } from '../cashback/cashback.service';
import { DriverReferralSummaryResponse } from '../network/network.service';
import { DriverQrLookupResponseDto } from './dto/driver-qr-lookup-response.dto';
import { DriverQrResponseDto } from './dto/driver-qr-response.dto';
import { DriverTransactionsQueryDto } from './dto/driver-transactions-query.dto';
import { DriverAffiliationResponseDto } from '../network/dto/driver-affiliation-response.dto';
import { DriverReferralBonusSummaryResponseDto } from '../network/dto/driver-referral-bonus-summary-response.dto';

@ApiTags('Drivers')
@ApiBearerAuth()
@Controller('drivers')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.DRIVER)
@ApiForbiddenResponse({ description: 'Accès réservé aux chauffeurs actifs' })
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @ApiOperation({ summary: 'Récupérer le dashboard chauffeur' })
  @ApiOkResponse({ description: 'Dashboard chauffeur retourné' })
  @Get('me/dashboard')
  getDashboard(
    @CurrentUserDecorator() currentUser: CurrentUser,
  ): Promise<DriverDashboardResponse> {
    return this.driversService.getDashboard(currentUser);
  }

  @ApiOperation({ summary: 'Récupérer les transactions du chauffeur connecté' })
  @ApiOkResponse({ description: 'Transactions chauffeur retournées' })
  @Get('me/transactions')
  getMyTransactions(
    @CurrentUserDecorator() currentUser: CurrentUser,
    @Query() query: DriverTransactionsQueryDto,
  ): Promise<PaginatedResponse<DriverTransactionResponse>> {
    return this.driversService.getMyTransactions(currentUser, query);
  }

  @ApiOperation({ summary: 'Récupérer le résumé cashback du chauffeur connecté' })
  @ApiOkResponse({ description: 'Résumé cashback retourné' })
  @Get('me/cashback')
  getMyCashbackSummary(
    @CurrentUserDecorator() currentUser: CurrentUser,
  ): Promise<DriverCashbackSummaryResponse> {
    return this.driversService.getMyCashbackSummary(currentUser);
  }

  @ApiOperation({ summary: 'Récupérer le token QR du chauffeur connecté' })
  @ApiOkResponse({ description: 'Token QR retourné', type: DriverQrResponseDto })
  @Get('me/qr')
  getMyQr(
    @CurrentUserDecorator() currentUser: CurrentUser,
  ): Promise<DriverQrResponseDto> {
    return this.driversService.getMyQr(currentUser);
  }

  @ApiOperation({ summary: 'Régénérer le token QR du chauffeur connecté' })
  @ApiOkResponse({ description: 'Token QR régénéré', type: DriverQrResponseDto })
  @Post('me/qr/rotate')
  rotateMyQrToken(
    @CurrentUserDecorator() currentUser: CurrentUser,
  ): Promise<DriverQrResponseDto> {
    return this.driversService.rotateMyQrToken(currentUser);
  }

  @ApiOperation({
    summary: "Récupérer l'affiliation organization active du chauffeur connecté",
  })
  @ApiOkResponse({
    description: 'Affiliation active retournée (ou null)',
    type: DriverAffiliationResponseDto,
  })
  @Get('me/affiliation')
  getMyAffiliation(
    @CurrentUserDecorator() currentUser: CurrentUser,
  ): Promise<DriverAffiliationResponseDto | null> {
    return this.driversService.getMyAffiliation(currentUser);
  }

  @ApiOperation({
    summary: 'Récupérer le résumé referral du chauffeur connecté',
  })
  @ApiOkResponse({ description: 'Résumé referral retourné' })
  @Get('me/referrals/summary')
  getMyReferralSummary(
    @CurrentUserDecorator() currentUser: CurrentUser,
  ): Promise<DriverReferralSummaryResponse> {
    return this.driversService.getMyReferralSummary(currentUser);
  }

  @ApiOperation({
    summary: 'Récupérer le résumé bonus referral du chauffeur connecté',
  })
  @ApiOkResponse({
    description: 'Résumé bonus referral retourné',
    type: DriverReferralBonusSummaryResponseDto,
  })
  @Get('me/referrals/bonus-summary')
  getMyReferralBonusSummary(
    @CurrentUserDecorator() currentUser: CurrentUser,
  ): Promise<DriverReferralBonusSummaryResponseDto> {
    return this.driversService.getMyReferralBonusSummary(currentUser);
  }

  @ApiOperation({ summary: 'Résoudre un chauffeur à partir de son token QR' })
  @ApiParam({
    name: 'qrCodeToken',
    description: 'Token QR chauffeur à résoudre',
    example: 'DRVQR-1712600000000-AB12CD34',
  })
  @ApiOkResponse({
    description: 'Chauffeur résolu via token QR',
    type: DriverQrLookupResponseDto,
  })
  @ApiForbiddenResponse({
    description: 'Opération réservée à CASHIER, STATION_MANAGER ou YELY_ADMIN',
  })
  @Roles(UserRole.CASHIER, UserRole.STATION_MANAGER, UserRole.YELY_ADMIN)
  @Get('resolve-by-qr/:qrCodeToken')
  resolveByQrToken(
    @Param('qrCodeToken') qrCodeToken: string,
  ): Promise<DriverQrLookupResponseDto> {
    return this.driversService.resolveByQrToken(qrCodeToken);
  }
}
