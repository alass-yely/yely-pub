import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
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
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreatePumpDto } from './dto/create-pump.dto';
import { PumpsQueryDto } from './dto/pumps-query.dto';
import { UpdatePumpDto } from './dto/update-pump.dto';
import { UpdatePumpStatusDto } from './dto/update-pump-status.dto';
import { PumpResponse, StationPumpsService } from './station-pumps.service';

@ApiTags('Station Pumps')
@ApiBearerAuth()
@Controller('stations/me/:stationId/pumps')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
export class StationPumpsController {
  constructor(private readonly stationPumpsService: StationPumpsService) {}

  @ApiOperation({
    summary:
      'Créer une pompe (owner ou manager actif de la station) - pumpCode normalisé automatiquement, aucune suppression physique en production',
  })
  @ApiParam({ name: 'stationId', format: 'uuid' })
  @ApiCreatedResponse({ description: 'Pompe créée' })
  @ApiBadRequestResponse({ description: 'Payload invalide' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiForbiddenResponse({ description: 'Accès réservé à STATION_OWNER/STATION_MANAGER' })
  @ApiNotFoundResponse({ description: 'Station introuvable dans le scope utilisateur' })
  @ApiConflictResponse({ description: 'Pump code déjà utilisé dans la station' })
  @Roles(UserRole.STATION_OWNER, UserRole.STATION_MANAGER)
  @Post()
  createPump(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Param('stationId') stationId: string,
    @Body() dto: CreatePumpDto,
  ): Promise<PumpResponse> {
    return this.stationPumpsService.createPump(currentUser, stationId, dto);
  }

  @ApiOperation({
    summary:
      'Lister les pompes de la station. CASHIER assigné actif: uniquement les pompes actives (includeInactive ignoré).',
  })
  @ApiParam({ name: 'stationId', format: 'uuid' })
  @ApiOkResponse({ description: 'Liste paginée des pompes' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiForbiddenResponse({
    description:
      'Accès réservé à STATION_OWNER/STATION_MANAGER/CASHIER (CASHIER assigné actif uniquement)',
  })
  @ApiNotFoundResponse({ description: 'Station introuvable dans le scope utilisateur' })
  @Roles(UserRole.STATION_OWNER, UserRole.STATION_MANAGER, UserRole.CASHIER)
  @Get()
  findPumps(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Param('stationId') stationId: string,
    @Query() query: PumpsQueryDto,
  ): Promise<PaginatedResponse<PumpResponse>> {
    return this.stationPumpsService.findPumps(currentUser, stationId, query);
  }

  @ApiOperation({ summary: 'Obtenir le détail d’une pompe' })
  @ApiParam({ name: 'stationId', format: 'uuid' })
  @ApiParam({ name: 'pumpId', format: 'uuid' })
  @ApiOkResponse({ description: 'Pompe trouvée' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiForbiddenResponse({ description: 'Accès réservé à STATION_OWNER/STATION_MANAGER' })
  @ApiNotFoundResponse({ description: 'Station ou pompe introuvable' })
  @Roles(UserRole.STATION_OWNER, UserRole.STATION_MANAGER)
  @Get(':pumpId')
  findPumpById(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Param('stationId') stationId: string,
    @Param('pumpId') pumpId: string,
  ): Promise<PumpResponse> {
    return this.stationPumpsService.findPumpById(currentUser, stationId, pumpId);
  }

  @ApiOperation({ summary: 'Modifier une pompe (label, pumpCode, fuelType)' })
  @ApiParam({ name: 'stationId', format: 'uuid' })
  @ApiParam({ name: 'pumpId', format: 'uuid' })
  @ApiOkResponse({ description: 'Pompe mise à jour' })
  @ApiBadRequestResponse({ description: 'Payload invalide' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiForbiddenResponse({ description: 'Accès réservé à STATION_OWNER/STATION_MANAGER' })
  @ApiNotFoundResponse({ description: 'Station ou pompe introuvable' })
  @ApiConflictResponse({ description: 'Pump code déjà utilisé dans la station' })
  @Roles(UserRole.STATION_OWNER, UserRole.STATION_MANAGER)
  @Patch(':pumpId')
  updatePump(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Param('stationId') stationId: string,
    @Param('pumpId') pumpId: string,
    @Body() dto: UpdatePumpDto,
  ): Promise<PumpResponse> {
    return this.stationPumpsService.updatePump(currentUser, stationId, pumpId, dto);
  }

  @ApiOperation({
    summary:
      'Activer/désactiver une pompe (soft status, pas de suppression physique)',
  })
  @ApiParam({ name: 'stationId', format: 'uuid' })
  @ApiParam({ name: 'pumpId', format: 'uuid' })
  @ApiOkResponse({ description: 'Statut pompe mis à jour' })
  @ApiBadRequestResponse({ description: 'Payload invalide' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiForbiddenResponse({ description: 'Accès réservé à STATION_OWNER/STATION_MANAGER' })
  @ApiNotFoundResponse({ description: 'Station ou pompe introuvable' })
  @Roles(UserRole.STATION_OWNER, UserRole.STATION_MANAGER)
  @Patch(':pumpId/status')
  updatePumpStatus(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Param('stationId') stationId: string,
    @Param('pumpId') pumpId: string,
    @Body() dto: UpdatePumpStatusDto,
  ): Promise<PumpResponse> {
    return this.stationPumpsService.updatePumpStatus(
      currentUser,
      stationId,
      pumpId,
      dto,
    );
  }
}
