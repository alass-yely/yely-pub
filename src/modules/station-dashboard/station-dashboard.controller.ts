import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dtos/pagination-query.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { StationDashboardTransactionsQueryDto } from './dto/station-dashboard-transactions-query.dto';
import {
  StationDashboardDriverSummary,
  StationDashboardOverviewResponse,
  StationDashboardService,
  StationDashboardStaffSummary,
  StationDashboardTransactionSummary,
} from './station-dashboard.service';

@ApiTags('Station Dashboard')
@ApiBearerAuth()
@Controller('station-dashboard')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.STATION_OWNER, UserRole.STATION_MANAGER, UserRole.YELY_ADMIN)
export class StationDashboardController {
  constructor(
    private readonly stationDashboardService: StationDashboardService,
  ) {}

  @ApiOperation({ summary: "Vue d'ensemble dashboard station du user connecté" })
  @ApiOkResponse({ description: 'Overview station retournée' })
  @ApiBadRequestResponse({
    description: 'Contexte station indisponible pour YELY_ADMIN sur /me',
  })
  @ApiNotFoundResponse({ description: 'Aucun contexte station trouvé' })
  @ApiForbiddenResponse({
    description: 'Accès réservé à STATION_OWNER, STATION_MANAGER ou YELY_ADMIN',
  })
  @Get('me/overview')
  getMeOverview(
    @CurrentUser() user: CurrentUserInterface,
  ): Promise<StationDashboardOverviewResponse> {
    return this.stationDashboardService.getMeOverview(user.id, user.role);
  }

  @ApiOperation({ summary: 'Lister les transactions de ma station' })
  @ApiOkResponse({ description: 'Liste paginée des transactions station' })
  @ApiBadRequestResponse({
    description: 'Contexte station indisponible pour YELY_ADMIN sur /me',
  })
  @ApiNotFoundResponse({ description: 'Aucun contexte station trouvé' })
  @ApiForbiddenResponse({
    description: 'Accès réservé à STATION_OWNER, STATION_MANAGER ou YELY_ADMIN',
  })
  @Get('me/transactions')
  getMeTransactions(
    @CurrentUser() user: CurrentUserInterface,
    @Query() query: StationDashboardTransactionsQueryDto,
  ): Promise<PaginatedResponse<StationDashboardTransactionSummary>> {
    return this.stationDashboardService.getMeTransactions(user.id, user.role, query);
  }

  @ApiOperation({ summary: 'Lister le staff actif de ma station' })
  @ApiOkResponse({ description: 'Liste paginée du staff actif station' })
  @ApiBadRequestResponse({
    description: 'Contexte station indisponible pour YELY_ADMIN sur /me',
  })
  @ApiNotFoundResponse({ description: 'Aucun contexte station trouvé' })
  @ApiForbiddenResponse({
    description: 'Accès réservé à STATION_OWNER, STATION_MANAGER ou YELY_ADMIN',
  })
  @Get('me/staff')
  getMeStaff(
    @CurrentUser() user: CurrentUserInterface,
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedResponse<StationDashboardStaffSummary>> {
    return this.stationDashboardService.getMeStaff(
      user.id,
      user.role,
      query.page,
      query.limit,
    );
  }

  @ApiOperation({ summary: 'Lister les chauffeurs récents de ma station' })
  @ApiOkResponse({ description: 'Liste paginée des chauffeurs station' })
  @ApiBadRequestResponse({
    description: 'Contexte station indisponible pour YELY_ADMIN sur /me',
  })
  @ApiNotFoundResponse({ description: 'Aucun contexte station trouvé' })
  @ApiForbiddenResponse({
    description: 'Accès réservé à STATION_OWNER, STATION_MANAGER ou YELY_ADMIN',
  })
  @Get('me/drivers')
  getMeDrivers(
    @CurrentUser() user: CurrentUserInterface,
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedResponse<StationDashboardDriverSummary>> {
    return this.stationDashboardService.getMeDrivers(
      user.id,
      user.role,
      query.page,
      query.limit,
    );
  }
}
