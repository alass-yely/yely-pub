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
import { CreateStationManagerDto } from './dto/create-station-manager.dto';
import { StationManagersQueryDto } from './dto/station-managers-query.dto';
import { UpdateStationManagerAssignmentStatusDto } from './dto/update-station-manager-assignment-status.dto';
import {
  StationManagerAssignmentResponse,
  StationManagersService,
} from './station-managers.service';

@ApiTags('Station Managers')
@ApiBearerAuth()
@Controller('stations/me/:stationId/managers')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.STATION_OWNER)
export class StationManagersController {
  constructor(private readonly stationManagersService: StationManagersService) {}

  @ApiOperation({ summary: 'Créer un STATION_MANAGER pour une station owner' })
  @ApiParam({ name: 'stationId', format: 'uuid' })
  @ApiCreatedResponse({ description: 'Manager créé et assigné à la station' })
  @ApiBadRequestResponse({ description: 'Payload invalide' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiForbiddenResponse({ description: 'Accès réservé à STATION_OWNER' })
  @ApiNotFoundResponse({ description: 'Station introuvable dans le scope owner' })
  @ApiConflictResponse({ description: 'Téléphone déjà utilisé' })
  @Post()
  createStationManager(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Param('stationId') stationId: string,
    @Body() dto: CreateStationManagerDto,
  ) {
    return this.stationManagersService.createStationManager(
      currentUser.id,
      stationId,
      dto,
    );
  }

  @ApiOperation({ summary: 'Lister les STATION_MANAGER actifs d’une station owner' })
  @ApiParam({ name: 'stationId', format: 'uuid' })
  @ApiOkResponse({ description: 'Liste paginée des managers actifs' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiForbiddenResponse({ description: 'Accès réservé à STATION_OWNER' })
  @ApiNotFoundResponse({ description: 'Station introuvable dans le scope owner' })
  @Get()
  findStationManagers(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Param('stationId') stationId: string,
    @Query() query: StationManagersQueryDto,
  ): Promise<PaginatedResponse<StationManagerAssignmentResponse>> {
    return this.stationManagersService.findStationManagers(
      currentUser.id,
      stationId,
      query,
    );
  }

  @ApiOperation({ summary: 'Activer/désactiver une assignation manager de station owner' })
  @ApiParam({ name: 'stationId', format: 'uuid' })
  @ApiParam({ name: 'assignmentId', format: 'uuid' })
  @ApiOkResponse({ description: 'Statut d’assignation manager mis à jour' })
  @ApiBadRequestResponse({ description: 'Payload invalide' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiForbiddenResponse({ description: 'Accès réservé à STATION_OWNER' })
  @ApiNotFoundResponse({ description: 'Station/assignation introuvable dans le scope owner' })
  @Patch(':assignmentId/status')
  updateStationManagerAssignmentStatus(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Param('stationId') stationId: string,
    @Param('assignmentId') assignmentId: string,
    @Body() dto: UpdateStationManagerAssignmentStatusDto,
  ) {
    return this.stationManagersService.updateStationManagerAssignmentStatus(
      currentUser.id,
      stationId,
      assignmentId,
      dto,
    );
  }
}
