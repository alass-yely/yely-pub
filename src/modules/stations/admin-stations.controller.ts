import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiUnauthorizedResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { AdminStationsQueryDto } from './dto/admin-stations-query.dto';
import { UpdateStationStatusDto } from './dto/update-station-status.dto';
import { StationResponse, StationsService } from './stations.service';

@ApiTags('Admin Stations')
@ApiBearerAuth()
@Controller('admin/stations')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.YELY_ADMIN)
@ApiForbiddenResponse({ description: 'Accès réservé à YELY_ADMIN' })
export class AdminStationsController {
  constructor(private readonly stationsService: StationsService) {}

  @ApiOperation({
    summary: 'Lister toutes les stations (admin, route préférée)',
  })
  @ApiOkResponse({ description: 'Liste paginée des stations' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @Get()
  findAllAdminStations(
    @Query() query: AdminStationsQueryDto,
  ): Promise<PaginatedResponse<StationResponse>> {
    return this.stationsService.findAllAdminStations(query);
  }

  @ApiOperation({
    summary: 'Mettre à jour le statut d’une station (admin, route préférée)',
  })
  @ApiParam({ name: 'stationId', description: 'Identifiant de la station', format: 'uuid' })
  @ApiOkResponse({ description: 'Statut station mis à jour' })
  @ApiBadRequestResponse({ description: 'Payload invalide' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiNotFoundResponse({ description: 'Station introuvable' })
  @Patch(':stationId/status')
  updateStationStatusByAdmin(
    @Param('stationId') stationId: string,
    @Body() dto: UpdateStationStatusDto,
  ): Promise<StationResponse> {
    return this.stationsService.updateStationStatusByAdmin(stationId, dto);
  }
}
