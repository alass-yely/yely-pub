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
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateNetworkLinkDto } from './dto/create-network-link.dto';
import { ListNetworkLinksQueryDto } from './dto/list-network-links-query.dto';
import { UpdateNetworkLinkStatusDto } from './dto/update-network-link-status.dto';
import { NetworkLinkResponse, NetworkService } from './network.service';

@ApiTags('Network')
@ApiBearerAuth()
@Controller('network-links')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.YELY_ADMIN)
export class NetworkController {
  constructor(private readonly networkService: NetworkService) {}

  @ApiOperation({ summary: 'Lister les liens réseau' })
  @ApiOkResponse({ description: 'Liste des liens réseau' })
  @Get()
  findAll(
    @Query() query: ListNetworkLinksQueryDto,
  ): Promise<PaginatedResponse<NetworkLinkResponse>> {
    return this.networkService.findAll(query);
  }

  @ApiOperation({ summary: 'Obtenir un lien réseau par identifiant' })
  @ApiParam({
    name: 'id',
    description: 'Identifiant du lien réseau',
    format: 'uuid',
  })
  @ApiOkResponse({ description: 'Lien réseau trouvé' })
  @ApiNotFoundResponse({ description: 'Lien réseau introuvable' })
  @Get(':id')
  findById(@Param('id') id: string) {
    return this.networkService.findById(id);
  }

  @ApiOperation({ summary: 'Créer un lien réseau' })
  @ApiBody({ type: CreateNetworkLinkDto })
  @ApiOkResponse({ description: 'Lien réseau créé' })
  @ApiNotFoundResponse({ description: 'Source ou cible introuvable' })
  @ApiConflictResponse({ description: 'Lien réseau déjà actif ou en attente' })
  @Post()
  create(@Body() dto: CreateNetworkLinkDto) {
    return this.networkService.create(dto);
  }

  @ApiOperation({ summary: "Mettre à jour le statut d'un lien réseau" })
  @ApiParam({
    name: 'id',
    description: 'Identifiant du lien réseau',
    format: 'uuid',
  })
  @ApiBody({ type: UpdateNetworkLinkStatusDto })
  @ApiOkResponse({ description: 'Statut mis à jour' })
  @ApiNotFoundResponse({ description: 'Lien réseau introuvable' })
  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateNetworkLinkStatusDto,
  ) {
    return this.networkService.updateStatus(id, dto);
  }

  @ApiOperation({ summary: 'Activer un lien réseau' })
  @ApiParam({
    name: 'id',
    description: 'Identifiant du lien réseau',
    format: 'uuid',
  })
  @ApiOkResponse({ description: 'Lien réseau activé' })
  @ApiNotFoundResponse({ description: 'Lien réseau introuvable' })
  @Patch(':id/activate')
  activate(@Param('id') id: string) {
    return this.networkService.activate(id);
  }

  @ApiOperation({ summary: 'Rejeter un lien réseau' })
  @ApiParam({
    name: 'id',
    description: 'Identifiant du lien réseau',
    format: 'uuid',
  })
  @ApiOkResponse({ description: 'Lien réseau rejeté' })
  @ApiNotFoundResponse({ description: 'Lien réseau introuvable' })
  @Patch(':id/reject')
  reject(@Param('id') id: string) {
    return this.networkService.reject(id);
  }
}
