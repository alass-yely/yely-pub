import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateCashbackEntryDto } from './dto/create-cashback-entry.dto';
import { CashbackListQueryDto } from './dto/cashback-list-query.dto';
import {
  BrandCashbackSummaryResponse,
  CashbackEntryResponse,
  CashbackService,
  DriverCashbackSummaryResponse,
  StationCashbackSummaryResponse,
} from './cashback.service';

@ApiTags('Cashback')
@ApiBearerAuth()
@Controller('cashback')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.YELY_ADMIN)
@ApiForbiddenResponse({ description: 'Opération réservée à YELY_ADMIN' })
export class CashbackController {
  constructor(private readonly cashbackService: CashbackService) {}

  @ApiOperation({ summary: 'Créer une entrée ledger cashback depuis une transaction' })
  @ApiBody({ type: CreateCashbackEntryDto })
  @ApiOkResponse({ description: 'Entrée cashback créée' })
  @ApiNotFoundResponse({ description: 'Transaction introuvable' })
  @ApiConflictResponse({
    description: 'Entrée cashback déjà existante pour cette transaction',
  })
  @Post('entries')
  createEntry(
    @Body() dto: CreateCashbackEntryDto,
  ): Promise<CashbackEntryResponse> {
    return this.cashbackService.createFromTransaction(dto);
  }

  @ApiOperation({ summary: 'Lister les entrées cashback' })
  @ApiOkResponse({ description: 'Liste des entrées cashback' })
  @Get('entries')
  findAll(
    @Query() query: CashbackListQueryDto,
  ): Promise<PaginatedResponse<CashbackEntryResponse>> {
    return this.cashbackService.findAll(query);
  }

  @ApiOperation({ summary: 'Obtenir une entrée cashback par identifiant' })
  @ApiParam({ name: 'id', description: "Identifiant de l'entrée cashback", format: 'uuid' })
  @ApiOkResponse({ description: 'Entrée cashback trouvée' })
  @ApiNotFoundResponse({ description: 'Entrée cashback introuvable' })
  @Get('entries/:id')
  findById(@Param('id') id: string): Promise<CashbackEntryResponse> {
    return this.cashbackService.findById(id);
  }

  @ApiOperation({
    summary: 'Obtenir une synthèse cashback simple par chauffeur',
  })
  @ApiParam({ name: 'driverId', description: 'Identifiant du chauffeur', format: 'uuid' })
  @ApiOkResponse({ description: 'Synthèse chauffeur retournée' })
  @ApiNotFoundResponse({ description: 'Chauffeur introuvable' })
  @Get('drivers/:driverId/summary')
  getDriverSummary(
    @Param('driverId') driverId: string,
  ): Promise<DriverCashbackSummaryResponse> {
    return this.cashbackService.getDriverSummary(driverId);
  }

  @ApiOperation({ summary: 'Obtenir une synthèse cashback simple par marque' })
  @ApiParam({
    name: 'stationBrandId',
    description: 'Identifiant de la marque station',
    format: 'uuid',
  })
  @ApiOkResponse({ description: 'Synthèse marque retournée' })
  @ApiNotFoundResponse({ description: 'Marque introuvable' })
  @Get('brands/:stationBrandId/summary')
  getBrandSummary(
    @Param('stationBrandId') stationBrandId: string,
  ): Promise<BrandCashbackSummaryResponse> {
    return this.cashbackService.getBrandSummary(stationBrandId);
  }

  @ApiOperation({ summary: 'Obtenir une synthèse cashback simple par station' })
  @ApiParam({ name: 'stationId', description: 'Identifiant de la station', format: 'uuid' })
  @ApiOkResponse({ description: 'Synthèse station retournée' })
  @ApiNotFoundResponse({ description: 'Station introuvable' })
  @Get('stations/:stationId/summary')
  getStationSummary(
    @Param('stationId') stationId: string,
  ): Promise<StationCashbackSummaryResponse> {
    return this.cashbackService.getStationSummary(stationId);
  }
}
