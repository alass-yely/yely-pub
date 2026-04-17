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
import { OrganizationDashboardTransactionsQueryDto } from './dto/organization-dashboard-transactions-query.dto';
import {
  OrganizationDashboardDriverSummary,
  OrganizationDashboardOverviewResponse,
  OrganizationDashboardStaffSummary,
  OrganizationDashboardService,
  OrganizationDashboardTransactionSummary,
} from './organization-dashboard.service';

@ApiTags('Organization Dashboard')
@ApiBearerAuth()
@Controller('organization-dashboard')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.ORG_OWNER, UserRole.ORG_MANAGER, UserRole.YELY_ADMIN)
export class OrganizationDashboardController {
  constructor(
    private readonly organizationDashboardService: OrganizationDashboardService,
  ) {}

  @ApiOperation({
    summary: "Vue d'ensemble dashboard organisation du user connecté",
  })
  @ApiOkResponse({ description: 'Overview organisation retournée' })
  @ApiBadRequestResponse({
    description:
      'Contexte organisation indisponible pour YELY_ADMIN sur le scope /me',
  })
  @ApiNotFoundResponse({ description: 'Aucun contexte organisation trouvé' })
  @ApiForbiddenResponse({
    description: 'Accès réservé à ORG_OWNER, ORG_MANAGER ou YELY_ADMIN',
  })
  @Get('me/overview')
  getMeOverview(
    @CurrentUser() user: CurrentUserInterface,
  ): Promise<OrganizationDashboardOverviewResponse> {
    return this.organizationDashboardService.getMeOverview(user.id, user.role);
  }

  @ApiOperation({ summary: 'Lister les chauffeurs de mon organisation' })
  @ApiOkResponse({ description: 'Liste paginée des chauffeurs organisation' })
  @ApiBadRequestResponse({
    description:
      'Contexte organisation indisponible pour YELY_ADMIN sur le scope /me',
  })
  @ApiNotFoundResponse({ description: 'Aucun contexte organisation trouvé' })
  @ApiForbiddenResponse({
    description: 'Accès réservé à ORG_OWNER, ORG_MANAGER ou YELY_ADMIN',
  })
  @Get('me/drivers')
  getMeDrivers(
    @CurrentUser() user: CurrentUserInterface,
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedResponse<OrganizationDashboardDriverSummary>> {
    return this.organizationDashboardService.getMeDrivers(
      user.id,
      user.role,
      query.page,
      query.limit,
    );
  }

  @ApiOperation({ summary: 'Lister les transactions de mon organisation' })
  @ApiOkResponse({ description: 'Liste paginée des transactions organisation' })
  @ApiBadRequestResponse({
    description:
      'Contexte organisation indisponible pour YELY_ADMIN sur le scope /me',
  })
  @ApiNotFoundResponse({ description: 'Aucun contexte organisation trouvé' })
  @ApiForbiddenResponse({
    description: 'Accès réservé à ORG_OWNER, ORG_MANAGER ou YELY_ADMIN',
  })
  @Get('me/transactions')
  getMeTransactions(
    @CurrentUser() user: CurrentUserInterface,
    @Query() query: OrganizationDashboardTransactionsQueryDto,
  ): Promise<PaginatedResponse<OrganizationDashboardTransactionSummary>> {
    return this.organizationDashboardService.getMeTransactions(
      user.id,
      user.role,
      query,
    );
  }

  @ApiOperation({ summary: 'Lister le staff de mon organisation' })
  @ApiOkResponse({ description: 'Liste paginée du staff organisation' })
  @ApiBadRequestResponse({
    description:
      'Contexte organisation indisponible pour YELY_ADMIN sur le scope /me',
  })
  @ApiNotFoundResponse({ description: 'Aucun contexte organisation trouvé' })
  @ApiForbiddenResponse({
    description: 'Accès réservé à ORG_OWNER, ORG_MANAGER ou YELY_ADMIN',
  })
  @Get('me/staff')
  getMeStaff(
    @CurrentUser() user: CurrentUserInterface,
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedResponse<OrganizationDashboardStaffSummary>> {
    return this.organizationDashboardService.getMeStaff(
      user.id,
      user.role,
      query.page,
      query.limit,
    );
  }
}
