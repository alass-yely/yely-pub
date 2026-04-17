import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import {
  AdminDashboardResponse,
  AdminOrganizationsSummaryResponse,
  AdminService,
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
}
