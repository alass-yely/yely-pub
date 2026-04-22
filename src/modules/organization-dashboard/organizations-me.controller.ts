import { Body, Controller, Get, Patch, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { CreateOrganizationManagerDto } from './dto/create-organization-manager.dto';
import { OrganizationMePaginationQueryDto } from './dto/organization-me-pagination-query.dto';
import { UpdateOrganizationMeProfileDto } from './dto/update-organization-me-profile.dto';
import {
  OrganizationMeDashboardDriversResponse,
  OrganizationMeDashboardOverviewResponse,
  OrganizationMeDashboardStaffResponse,
  OrganizationMeManagerResponse,
  OrganizationMeProfileResponse,
  OrganizationDashboardService,
} from './organization-dashboard.service';

@ApiTags('Organizations Me')
@ApiBearerAuth()
@Controller('organizations/me')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.ORG_OWNER, UserRole.ORG_MANAGER, UserRole.YELY_ADMIN)
export class OrganizationsMeController {
  constructor(
    private readonly organizationDashboardService: OrganizationDashboardService,
  ) {}

  @ApiOperation({ summary: "Overview dashboard de l'organisation courante" })
  @ApiOkResponse({ description: 'Overview organisation retournée' })
  @ApiNotFoundResponse({ description: 'Contexte organisation introuvable' })
  @ApiForbiddenResponse({ description: 'Rôle non autorisé' })
  @Get('dashboard/overview')
  getDashboardOverview(
    @CurrentUser() user: CurrentUserInterface,
  ): Promise<OrganizationMeDashboardOverviewResponse> {
    return this.organizationDashboardService.getOrganizationsMeDashboardOverview(
      user.id,
      user.role,
    );
  }

  @ApiOperation({ summary: 'Lister les chauffeurs affiliés à mon organisation' })
  @ApiOkResponse({ description: 'Chauffeurs affiliés retournés' })
  @ApiNotFoundResponse({ description: 'Contexte organisation introuvable' })
  @ApiForbiddenResponse({ description: 'Rôle non autorisé' })
  @Get('dashboard/drivers')
  getDashboardDrivers(
    @CurrentUser() user: CurrentUserInterface,
    @Query() query: OrganizationMePaginationQueryDto,
  ): Promise<OrganizationMeDashboardDriversResponse> {
    return this.organizationDashboardService.getOrganizationsMeDashboardDrivers(
      user.id,
      user.role,
      query.page,
      query.pageSize,
    );
  }

  @ApiOperation({ summary: "Lister les managers de l'organisation courante" })
  @ApiOkResponse({ description: 'Managers organisation retournés' })
  @ApiNotFoundResponse({ description: 'Contexte organisation introuvable' })
  @ApiForbiddenResponse({ description: 'Rôle non autorisé' })
  @Get('dashboard/staff')
  getDashboardStaff(
    @CurrentUser() user: CurrentUserInterface,
    @Query() query: OrganizationMePaginationQueryDto,
  ): Promise<OrganizationMeDashboardStaffResponse> {
    return this.organizationDashboardService.getOrganizationsMeDashboardStaff(
      user.id,
      user.role,
      query.page,
      query.pageSize,
    );
  }

  @ApiOperation({ summary: 'Récupérer mon profil organisation' })
  @ApiOkResponse({ description: 'Profil organisation retourné' })
  @ApiNotFoundResponse({ description: 'Utilisateur ou organisation introuvable' })
  @ApiForbiddenResponse({ description: 'Rôle non autorisé' })
  @Get('profile')
  getMeProfile(
    @CurrentUser() user: CurrentUserInterface,
  ): Promise<OrganizationMeProfileResponse> {
    return this.organizationDashboardService.getOrganizationMeProfile(
      user.id,
      user.role,
    );
  }

  @ApiOperation({ summary: 'Mettre à jour mon profil organisation' })
  @ApiBody({ type: UpdateOrganizationMeProfileDto })
  @ApiOkResponse({ description: 'Profil mis à jour' })
  @ApiConflictResponse({
    description: 'Téléphone ou email déjà utilisés',
  })
  @ApiNotFoundResponse({ description: 'Utilisateur ou organisation introuvable' })
  @ApiForbiddenResponse({ description: 'Rôle non autorisé' })
  @Patch('profile')
  updateMeProfile(
    @CurrentUser() user: CurrentUserInterface,
    @Body() dto: UpdateOrganizationMeProfileDto,
  ): Promise<OrganizationMeProfileResponse> {
    return this.organizationDashboardService.updateOrganizationMeProfile(
      user.id,
      user.role,
      dto,
    );
  }

  @ApiOperation({ summary: "Créer un manager pour l'organisation courante" })
  @ApiBody({ type: CreateOrganizationManagerDto })
  @ApiOkResponse({ description: 'Manager créé' })
  @ApiConflictResponse({
    description: 'Téléphone ou email déjà utilisés',
  })
  @ApiNotFoundResponse({ description: 'Contexte organisation introuvable' })
  @ApiForbiddenResponse({ description: 'Rôle non autorisé' })
  @Post('staff/managers')
  createManager(
    @CurrentUser() user: CurrentUserInterface,
    @Body() dto: CreateOrganizationManagerDto,
  ): Promise<OrganizationMeManagerResponse> {
    return this.organizationDashboardService.createOrganizationManager(
      user.id,
      user.role,
      dto,
    );
  }
}
