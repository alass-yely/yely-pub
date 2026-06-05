import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiUnauthorizedResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ListQueryDto } from '../../common/dto/list-query.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { StationScopeGuard } from '../../common/guards/station-scope.guard';
import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateStationDto } from './dto/create-station.dto';
import { CreateMyStationDto } from './dto/create-my-station.dto';
import { MyStationsQueryDto } from './dto/my-stations-query.dto';
import { UpdateMyStationDto } from './dto/update-my-station.dto';
import { UpdateStationDto } from './dto/update-station.dto';
import {
  StationDashboardResponse,
  StationDashboardTransactionResponse,
  StationResponse,
  StationsService,
} from './stations.service';

@ApiTags('Stations')
@ApiBearerAuth()
@Controller('stations')
@UseGuards(JwtAuthGuard, AccountActiveGuard)
export class StationsController {
  constructor(private readonly stationsService: StationsService) {}

  @ApiOperation({
    summary:
      'Créer une station pour le owner connecté (stationCode auto-généré)',
  })
  @ApiBody({ type: CreateMyStationDto })
  @ApiCreatedResponse({ description: 'Station créée' })
  @ApiBadRequestResponse({ description: 'Payload invalide' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiForbiddenResponse({ description: 'Accès réservé à STATION_OWNER' })
  @ApiNotFoundResponse({ description: 'Station brand introuvable' })
  @Roles(UserRole.STATION_OWNER)
  @UseGuards(RolesGuard)
  @Post('me')
  createMyStation(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Body() dto: CreateMyStationDto,
  ): Promise<StationResponse> {
    return this.stationsService.createMyStation(currentUser.id, dto);
  }

  @ApiOperation({ summary: 'Lister les stations du owner connecté' })
  @ApiOkResponse({ description: 'Liste paginée des stations owner' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiForbiddenResponse({ description: 'Accès réservé à STATION_OWNER' })
  @Roles(UserRole.STATION_OWNER)
  @UseGuards(RolesGuard)
  @Get('me')
  findMyStations(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Query() query: MyStationsQueryDto,
  ): Promise<PaginatedResponse<StationResponse>> {
    return this.stationsService.findMyStations(currentUser.id, query);
  }

  @ApiOperation({ summary: 'Obtenir le détail d’une station du owner connecté' })
  @ApiParam({ name: 'stationId', description: 'Identifiant de la station', format: 'uuid' })
  @ApiOkResponse({ description: 'Station trouvée' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiForbiddenResponse({ description: 'Accès réservé à STATION_OWNER' })
  @ApiNotFoundResponse({ description: 'Station introuvable' })
  @Roles(UserRole.STATION_OWNER)
  @UseGuards(RolesGuard)
  @Get('me/:stationId')
  findMyStationById(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Param('stationId') stationId: string,
  ): Promise<StationResponse> {
    return this.stationsService.findMyStationById(currentUser.id, stationId);
  }

  @ApiOperation({
    summary:
      'Mettre à jour une station du owner connecté (stationCode, ownerId et status non modifiables)',
  })
  @ApiParam({ name: 'stationId', description: 'Identifiant de la station', format: 'uuid' })
  @ApiBody({ type: UpdateMyStationDto })
  @ApiOkResponse({ description: 'Station mise à jour' })
  @ApiBadRequestResponse({ description: 'Payload invalide' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiForbiddenResponse({ description: 'Accès réservé à STATION_OWNER' })
  @ApiNotFoundResponse({ description: 'Station ou brand introuvable' })
  @Roles(UserRole.STATION_OWNER)
  @UseGuards(RolesGuard)
  @Patch('me/:stationId')
  updateMyStation(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Param('stationId') stationId: string,
    @Body() dto: UpdateMyStationDto,
  ): Promise<StationResponse> {
    return this.stationsService.updateMyStation(currentUser.id, stationId, dto);
  }

  @ApiOperation({
    summary:
      'Lister les stations (legacy admin route, préférer GET /admin/stations)',
  })
  @ApiOkResponse({ description: 'Liste des stations' })
  @ApiForbiddenResponse({ description: 'Opération réservée à YELY_ADMIN' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Get()
  findAll(
    @Query() query: ListQueryDto,
  ): Promise<PaginatedResponse<StationResponse>> {
    return this.stationsService.findAll(query);
  }

  @ApiOperation({ summary: 'Obtenir une station par identifiant' })
  @ApiParam({ name: 'id', description: 'Identifiant de la station', format: 'uuid' })
  @ApiOkResponse({ description: 'Station trouvée' })
  @ApiNotFoundResponse({ description: 'Station introuvable' })
  @ApiForbiddenResponse({
    description: 'Opération réservée à STATION_MANAGER, STATION_OWNER ou YELY_ADMIN',
  })
  @Roles(UserRole.STATION_MANAGER, UserRole.STATION_OWNER, UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard, StationScopeGuard)
  @Get(':id')
  findById(@Param('id') id: string): Promise<StationResponse> {
    return this.stationsService.findById(id);
  }

  @ApiOperation({ summary: 'Obtenir le dashboard opérationnel d’une station' })
  @ApiParam({ name: 'id', description: 'Identifiant de la station', format: 'uuid' })
  @ApiOkResponse({ description: 'Dashboard station retourné' })
  @ApiNotFoundResponse({ description: 'Station introuvable' })
  @ApiForbiddenResponse({
    description: 'Opération réservée à STATION_MANAGER, STATION_OWNER ou YELY_ADMIN',
  })
  @Roles(UserRole.STATION_MANAGER, UserRole.STATION_OWNER, UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard, StationScopeGuard)
  @Get(':id/dashboard')
  getDashboard(@Param('id') id: string): Promise<StationDashboardResponse> {
    return this.stationsService.getDashboard(id);
  }

  @ApiOperation({
    summary: 'Obtenir les transactions confirmées du jour pour une station',
  })
  @ApiParam({ name: 'id', description: 'Identifiant de la station', format: 'uuid' })
  @ApiOkResponse({ description: 'Transactions du jour retournées' })
  @ApiNotFoundResponse({ description: 'Station introuvable' })
  @ApiForbiddenResponse({
    description: 'Opération réservée à STATION_MANAGER, STATION_OWNER ou YELY_ADMIN',
  })
  @Roles(UserRole.STATION_MANAGER, UserRole.STATION_OWNER, UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard, StationScopeGuard)
  @Get(':id/transactions/today')
  getTodayTransactions(
    @Param('id') id: string,
  ): Promise<StationDashboardTransactionResponse[]> {
    return this.stationsService.getTodayTransactions(id);
  }

  @ApiOperation({
    summary: 'Obtenir l’historique simple des transactions confirmées d’une station',
  })
  @ApiParam({ name: 'id', description: 'Identifiant de la station', format: 'uuid' })
  @ApiOkResponse({ description: 'Historique station retourné' })
  @ApiNotFoundResponse({ description: 'Station introuvable' })
  @ApiForbiddenResponse({
    description: 'Opération réservée à STATION_MANAGER, STATION_OWNER ou YELY_ADMIN',
  })
  @Roles(UserRole.STATION_MANAGER, UserRole.STATION_OWNER, UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard, StationScopeGuard)
  @Get(':id/transactions')
  getTransactions(
    @Param('id') id: string,
  ): Promise<StationDashboardTransactionResponse[]> {
    return this.stationsService.getTransactions(id);
  }

  @ApiOperation({ summary: 'Créer une station' })
  @ApiBody({ type: CreateStationDto })
  @ApiCreatedResponse({ description: 'Station créée' })
  @ApiConflictResponse({ description: 'Code station déjà existant' })
  @ApiNotFoundResponse({ description: 'Brand ou owner introuvable' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Post()
  create(@Body() dto: CreateStationDto): Promise<StationResponse> {
    return this.stationsService.create(dto);
  }

  @ApiOperation({ summary: 'Mettre à jour une station' })
  @ApiParam({ name: 'id', description: 'Identifiant de la station', format: 'uuid' })
  @ApiBody({ type: UpdateStationDto })
  @ApiOkResponse({ description: 'Station mise à jour' })
  @ApiConflictResponse({ description: 'Code station déjà existant' })
  @ApiNotFoundResponse({ description: 'Station, brand ou owner introuvable' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateStationDto,
  ): Promise<StationResponse> {
    return this.stationsService.update(id, dto);
  }

  @ApiOperation({ summary: 'Activer une station' })
  @ApiParam({ name: 'id', description: 'Identifiant de la station', format: 'uuid' })
  @ApiOkResponse({ description: 'Station activée' })
  @ApiNotFoundResponse({ description: 'Station introuvable' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Patch(':id/activate')
  activate(@Param('id') id: string): Promise<StationResponse> {
    return this.stationsService.activate(id);
  }

  @ApiOperation({ summary: 'Suspendre une station' })
  @ApiParam({ name: 'id', description: 'Identifiant de la station', format: 'uuid' })
  @ApiOkResponse({ description: 'Station suspendue' })
  @ApiNotFoundResponse({ description: 'Station introuvable' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Patch(':id/suspend')
  suspend(@Param('id') id: string): Promise<StationResponse> {
    return this.stationsService.suspend(id);
  }
}
