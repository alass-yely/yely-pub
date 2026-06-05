import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiUnauthorizedResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { AdminUsersQueryDto } from './dto/admin-users-query.dto';
import { CreateStationOwnerDto } from './dto/create-station-owner.dto';
import {
  AdminDashboardResponse,
  AdminListUserResponse,
  AdminOrganizationsSummaryResponse,
  AdminService,
  AdminStationOwnerResponse,
  AdminStationsSummaryResponse,
  AdminTransactionsSummaryResponse,
  AdminUsersSummaryResponse,
} from './admin.service';

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.YELY_ADMIN)
@ApiForbiddenResponse({ description: 'Accès réservé à YELY_ADMIN' })
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @ApiOperation({ summary: 'Récupérer le dashboard global admin' })
  @ApiOkResponse({ description: 'Dashboard admin retourné' })
  @Get('dashboard')
  getDashboard(): Promise<AdminDashboardResponse> {
    return this.adminService.getDashboard();
  }

  @ApiOperation({ summary: 'Récupérer le résumé global utilisateurs' })
  @ApiOkResponse({ description: 'Résumé utilisateurs retourné' })
  @Get('users/summary')
  getUsersSummary(): Promise<AdminUsersSummaryResponse> {
    return this.adminService.getUsersSummary();
  }

  @ApiOperation({ summary: 'Lister les utilisateurs (admin)' })
  @ApiOkResponse({ description: 'Liste paginée des utilisateurs' })
  @Get('users')
  getUsers(
    @Query() query: AdminUsersQueryDto,
  ): Promise<PaginatedResponse<AdminListUserResponse>> {
    return this.adminService.findAllUsers(query);
  }

  @ApiOperation({ summary: 'Récupérer le résumé global transactions' })
  @ApiOkResponse({ description: 'Résumé transactions retourné' })
  @Get('transactions/summary')
  getTransactionsSummary(): Promise<AdminTransactionsSummaryResponse> {
    return this.adminService.getTransactionsSummary();
  }

  @ApiOperation({ summary: 'Récupérer le résumé global stations' })
  @ApiOkResponse({ description: 'Résumé stations retourné' })
  @Get('stations/summary')
  getStationsSummary(): Promise<AdminStationsSummaryResponse> {
    return this.adminService.getStationsSummary();
  }

  @ApiOperation({ summary: 'Récupérer le résumé global organisations' })
  @ApiOkResponse({ description: 'Résumé organisations retourné' })
  @Get('organizations/summary')
  getOrganizationsSummary(): Promise<AdminOrganizationsSummaryResponse> {
    return this.adminService.getOrganizationsSummary();
  }

  @ApiOperation({
    summary:
      'Créer un compte propriétaire de station ACTIVE (rôle forcé STATION_OWNER)',
  })
  @ApiCreatedResponse({
    description: 'Compte station owner créé avec succès',
  })
  @ApiBadRequestResponse({ description: 'Payload invalide' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiForbiddenResponse({ description: 'Accès réservé à YELY_ADMIN actif' })
  @ApiConflictResponse({ description: 'Téléphone déjà utilisé' })
  @Post('station-owners')
  createStationOwner(
    @Body() dto: CreateStationOwnerDto,
  ): Promise<AdminStationOwnerResponse> {
    return this.adminService.createStationOwner(dto);
  }
}
