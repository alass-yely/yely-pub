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
import { CreateStationCashierDto } from './dto/create-station-cashier.dto';
import { StationCashiersQueryDto } from './dto/station-cashiers-query.dto';
import { UpdateStationCashierAssignmentStatusDto } from './dto/update-station-cashier-assignment-status.dto';
import {
  StationCashierAssignmentResponse,
  StationCashiersService,
} from './station-cashiers.service';

@ApiTags('Station Cashiers')
@ApiBearerAuth()
@Controller('stations/me/:stationId/cashiers')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.STATION_OWNER, UserRole.STATION_MANAGER)
export class StationCashiersController {
  constructor(private readonly stationCashiersService: StationCashiersService) {}

  @ApiOperation({ summary: 'Créer un CASHIER (pompiste terrain) pour la station' })
  @ApiParam({ name: 'stationId', format: 'uuid' })
  @ApiCreatedResponse({ description: 'CASHIER créé et assigné' })
  @ApiBadRequestResponse({ description: 'Payload invalide' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiForbiddenResponse({ description: 'Accès réservé owner/manager' })
  @ApiNotFoundResponse({ description: 'Station hors scope' })
  @ApiConflictResponse({ description: 'Téléphone déjà utilisé' })
  @Post()
  createStationCashier(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Param('stationId') stationId: string,
    @Body() dto: CreateStationCashierDto,
  ): Promise<StationCashierAssignmentResponse> {
    return this.stationCashiersService.createStationCashier(
      currentUser,
      stationId,
      dto,
    );
  }

  @ApiOperation({ summary: 'Lister les CASHIER d’une station' })
  @ApiParam({ name: 'stationId', format: 'uuid' })
  @ApiOkResponse({ description: 'Liste paginée des CASHIER' })
  @Get()
  findStationCashiers(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Param('stationId') stationId: string,
    @Query() query: StationCashiersQueryDto,
  ): Promise<PaginatedResponse<StationCashierAssignmentResponse>> {
    return this.stationCashiersService.findStationCashiers(
      currentUser,
      stationId,
      query,
    );
  }

  @ApiOperation({ summary: 'Activer/désactiver une assignation CASHIER' })
  @ApiParam({ name: 'stationId', format: 'uuid' })
  @ApiParam({ name: 'assignmentId', format: 'uuid' })
  @ApiOkResponse({ description: 'Assignation CASHIER mise à jour' })
  @Patch(':assignmentId/status')
  updateStationCashierAssignmentStatus(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Param('stationId') stationId: string,
    @Param('assignmentId') assignmentId: string,
    @Body() dto: UpdateStationCashierAssignmentStatusDto,
  ): Promise<StationCashierAssignmentResponse> {
    return this.stationCashiersService.updateStationCashierAssignmentStatus(
      currentUser,
      stationId,
      assignmentId,
      dto,
    );
  }
}
