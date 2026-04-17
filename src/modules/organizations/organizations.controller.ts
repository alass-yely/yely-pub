import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { ListQueryDto } from '../../common/dto/list-query.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OrganizationScopeGuard } from '../../common/guards/organization-scope.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { OrganizationResponse, OrganizationsService } from './organizations.service';

@ApiTags('Organizations')
@ApiBearerAuth()
@Controller('organizations')
@UseGuards(JwtAuthGuard, AccountActiveGuard)
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @ApiOperation({ summary: 'Lister les organisations' })
  @ApiOkResponse({ description: 'Liste des organisations' })
  @ApiForbiddenResponse({ description: 'Opération réservée à YELY_ADMIN' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Get()
  findAll(
    @Query() query: ListQueryDto,
  ): Promise<PaginatedResponse<OrganizationResponse>> {
    return this.organizationsService.findAll(query);
  }

  @ApiOperation({ summary: 'Obtenir une organisation par identifiant' })
  @ApiParam({ name: 'id', description: "Identifiant de l'organisation", format: 'uuid' })
  @ApiOkResponse({ description: 'Organisation trouvée' })
  @ApiNotFoundResponse({ description: 'Organisation introuvable' })
  @ApiForbiddenResponse({
    description: 'Opération réservée à ORG_MANAGER, ORG_OWNER ou YELY_ADMIN',
  })
  @Roles(UserRole.ORG_MANAGER, UserRole.ORG_OWNER, UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard, OrganizationScopeGuard)
  @Get(':id')
  findById(@Param('id') id: string): Promise<OrganizationResponse> {
    return this.organizationsService.findById(id);
  }

  @ApiOperation({ summary: 'Créer une organisation' })
  @ApiBody({ type: CreateOrganizationDto })
  @ApiOkResponse({ description: 'Organisation créée' })
  @ApiConflictResponse({ description: "Code d'affiliation déjà existant" })
  @ApiNotFoundResponse({ description: 'Owner introuvable' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Post()
  create(@Body() dto: CreateOrganizationDto): Promise<OrganizationResponse> {
    return this.organizationsService.create(dto);
  }

  @ApiOperation({ summary: 'Mettre à jour une organisation' })
  @ApiParam({ name: 'id', description: "Identifiant de l'organisation", format: 'uuid' })
  @ApiBody({ type: UpdateOrganizationDto })
  @ApiOkResponse({ description: 'Organisation mise à jour' })
  @ApiConflictResponse({ description: "Code d'affiliation déjà existant" })
  @ApiNotFoundResponse({ description: 'Organisation introuvable' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateOrganizationDto,
  ): Promise<OrganizationResponse> {
    return this.organizationsService.update(id, dto);
  }

  @ApiOperation({ summary: 'Activer une organisation' })
  @ApiParam({ name: 'id', description: "Identifiant de l'organisation", format: 'uuid' })
  @ApiOkResponse({ description: 'Organisation activée' })
  @ApiNotFoundResponse({ description: 'Organisation introuvable' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Patch(':id/activate')
  activate(@Param('id') id: string): Promise<OrganizationResponse> {
    return this.organizationsService.activate(id);
  }

  @ApiOperation({ summary: 'Suspendre une organisation' })
  @ApiParam({ name: 'id', description: "Identifiant de l'organisation", format: 'uuid' })
  @ApiOkResponse({ description: 'Organisation suspendue' })
  @ApiNotFoundResponse({ description: 'Organisation introuvable' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Patch(':id/suspend')
  suspend(@Param('id') id: string): Promise<OrganizationResponse> {
    return this.organizationsService.suspend(id);
  }
}
