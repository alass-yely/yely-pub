import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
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
import { RolesGuard } from '../../common/guards/roles.guard';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateStationBrandDto } from './dto/create-station-brand.dto';
import { UpdateStationBrandDto } from './dto/update-station-brand.dto';
import {
  StationBrandResponse,
  StationBrandsService,
} from './station-brands.service';

@ApiTags('Station Brands')
@ApiBearerAuth()
@Controller('station-brands')
@UseGuards(JwtAuthGuard, AccountActiveGuard)
export class StationBrandsController {
  constructor(private readonly stationBrandsService: StationBrandsService) {}

  @ApiOperation({ summary: 'Lister les marques partenaires' })
  @ApiOkResponse({ description: 'Liste des marques partenaires' })
  @ApiForbiddenResponse({
    description: 'Opération réservée à STATION_MANAGER, STATION_OWNER ou YELY_ADMIN',
  })
  @Roles(UserRole.STATION_MANAGER, UserRole.STATION_OWNER, UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Get()
  findAll(
    @Query() query: ListQueryDto,
  ): Promise<PaginatedResponse<StationBrandResponse>> {
    return this.stationBrandsService.findAll(query);
  }

  @ApiOperation({ summary: 'Obtenir une marque partenaire par identifiant' })
  @ApiParam({ name: 'id', description: 'Identifiant de la marque station', format: 'uuid' })
  @ApiOkResponse({ description: 'Marque partenaire trouvée' })
  @ApiNotFoundResponse({ description: 'Marque partenaire introuvable' })
  @ApiForbiddenResponse({
    description: 'Opération réservée à STATION_MANAGER, STATION_OWNER ou YELY_ADMIN',
  })
  @Roles(UserRole.STATION_MANAGER, UserRole.STATION_OWNER, UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Get(':id')
  findById(@Param('id') id: string): Promise<StationBrandResponse> {
    return this.stationBrandsService.findById(id);
  }

  @ApiOperation({ summary: 'Créer une marque partenaire' })
  @ApiBody({ type: CreateStationBrandDto })
  @ApiOkResponse({ description: 'Marque partenaire créée' })
  @ApiConflictResponse({ description: 'Nom ou code déjà existant' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Post()
  create(@Body() dto: CreateStationBrandDto): Promise<StationBrandResponse> {
    return this.stationBrandsService.create(dto);
  }

  @ApiOperation({ summary: 'Mettre à jour une marque partenaire' })
  @ApiParam({ name: 'id', description: 'Identifiant de la marque station', format: 'uuid' })
  @ApiBody({ type: UpdateStationBrandDto })
  @ApiOkResponse({ description: 'Marque partenaire mise à jour' })
  @ApiNotFoundResponse({ description: 'Marque partenaire introuvable' })
  @ApiConflictResponse({ description: 'Nom ou code déjà existant' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateStationBrandDto,
  ): Promise<StationBrandResponse> {
    return this.stationBrandsService.update(id, dto);
  }

  @ApiOperation({ summary: 'Activer une marque partenaire' })
  @ApiParam({ name: 'id', description: 'Identifiant de la marque station', format: 'uuid' })
  @ApiOkResponse({ description: 'Marque partenaire activée' })
  @ApiNotFoundResponse({ description: 'Marque partenaire introuvable' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Patch(':id/activate')
  activate(@Param('id') id: string): Promise<StationBrandResponse> {
    return this.stationBrandsService.activate(id);
  }

  @ApiOperation({ summary: 'Désactiver une marque partenaire' })
  @ApiParam({ name: 'id', description: 'Identifiant de la marque station', format: 'uuid' })
  @ApiOkResponse({ description: 'Marque partenaire désactivée' })
  @ApiNotFoundResponse({ description: 'Marque partenaire introuvable' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Patch(':id/deactivate')
  deactivate(@Param('id') id: string): Promise<StationBrandResponse> {
    return this.stationBrandsService.deactivate(id);
  }
}
