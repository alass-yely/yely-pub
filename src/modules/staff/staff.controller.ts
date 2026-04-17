import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AssignOrganizationStaffDto } from './dto/assign-organization-staff.dto';
import { AssignStationStaffDto } from './dto/assign-station-staff.dto';
import { StaffService } from './staff.service';

@ApiTags('Staff')
@ApiBearerAuth()
@Controller('staff')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.YELY_ADMIN)
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @ApiOperation({ summary: "Lister les affectations staff d'une station" })
  @ApiQuery({
    name: 'stationId',
    required: false,
    description: 'Filtrer les affectations par station',
    schema: { format: 'uuid' },
  })
  @ApiOkResponse({ description: 'Affectations station retournées' })
  @Get('stations/assignments')
  listStationAssignments(@Query('stationId') stationId?: string) {
    return this.staffService.listStationAssignments(stationId);
  }

  @ApiOperation({ summary: 'Affecter un utilisateur à une station' })
  @ApiBody({ type: AssignStationStaffDto })
  @ApiOkResponse({ description: 'Affectation station créée ou réactivée' })
  @ApiNotFoundResponse({ description: 'User ou station introuvable' })
  @ApiConflictResponse({ description: 'Affectation déjà active' })
  @Post('stations/assignments')
  assignUserToStation(@Body() dto: AssignStationStaffDto) {
    return this.staffService.assignUserToStation(dto);
  }

  @ApiOperation({ summary: 'Activer une affectation station' })
  @ApiParam({ name: 'id', description: "Identifiant de l'affectation station", format: 'uuid' })
  @ApiOkResponse({ description: 'Affectation station activée' })
  @ApiNotFoundResponse({ description: 'Affectation station introuvable' })
  @Patch('stations/assignments/:id/activate')
  activateStationAssignment(@Param('id') id: string) {
    return this.staffService.activateStationAssignment(id);
  }

  @ApiOperation({ summary: 'Désactiver une affectation station' })
  @ApiParam({ name: 'id', description: "Identifiant de l'affectation station", format: 'uuid' })
  @ApiOkResponse({ description: 'Affectation station désactivée' })
  @ApiNotFoundResponse({ description: 'Affectation station introuvable' })
  @Patch('stations/assignments/:id/deactivate')
  deactivateStationAssignment(@Param('id') id: string) {
    return this.staffService.deactivateStationAssignment(id);
  }

  @ApiOperation({ summary: "Lister les affectations staff d'une organisation" })
  @ApiQuery({
    name: 'organizationId',
    required: false,
    description: 'Filtrer les affectations par organisation',
    schema: { format: 'uuid' },
  })
  @ApiOkResponse({ description: 'Affectations organisation retournées' })
  @Get('organizations/assignments')
  listOrganizationAssignments(@Query('organizationId') organizationId?: string) {
    return this.staffService.listOrganizationAssignments(organizationId);
  }

  @ApiOperation({ summary: 'Affecter un utilisateur à une organisation' })
  @ApiBody({ type: AssignOrganizationStaffDto })
  @ApiOkResponse({ description: 'Affectation organisation créée ou réactivée' })
  @ApiNotFoundResponse({ description: 'User ou organisation introuvable' })
  @ApiConflictResponse({ description: 'Affectation déjà active' })
  @Post('organizations/assignments')
  assignUserToOrganization(@Body() dto: AssignOrganizationStaffDto) {
    return this.staffService.assignUserToOrganization(dto);
  }

  @ApiOperation({ summary: 'Activer une affectation organisation' })
  @ApiParam({
    name: 'id',
    description: "Identifiant de l'affectation organisation",
    format: 'uuid',
  })
  @ApiOkResponse({ description: 'Affectation organisation activée' })
  @ApiNotFoundResponse({ description: 'Affectation organisation introuvable' })
  @Patch('organizations/assignments/:id/activate')
  activateOrganizationAssignment(@Param('id') id: string) {
    return this.staffService.activateOrganizationAssignment(id);
  }

  @ApiOperation({ summary: 'Désactiver une affectation organisation' })
  @ApiParam({
    name: 'id',
    description: "Identifiant de l'affectation organisation",
    format: 'uuid',
  })
  @ApiOkResponse({ description: 'Affectation organisation désactivée' })
  @ApiNotFoundResponse({ description: 'Affectation organisation introuvable' })
  @Patch('organizations/assignments/:id/deactivate')
  deactivateOrganizationAssignment(@Param('id') id: string) {
    return this.staffService.deactivateOrganizationAssignment(id);
  }
}
