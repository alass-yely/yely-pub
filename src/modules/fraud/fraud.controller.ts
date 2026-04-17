import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiForbiddenResponse,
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
import { CreateFraudAlertDto } from './dto/create-fraud-alert.dto';
import { FraudAlertsQueryDto } from './dto/fraud-alerts-query.dto';
import { ResolveFraudAlertDto } from './dto/resolve-fraud-alert.dto';
import { FraudAlertResponse, FraudService } from './fraud.service';

@ApiTags('Fraud')
@ApiBearerAuth()
@Controller('fraud')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.YELY_ADMIN)
@ApiForbiddenResponse({ description: 'Accès réservé à YELY_ADMIN' })
export class FraudController {
  constructor(private readonly fraudService: FraudService) {}

  @ApiOperation({
    summary: 'Créer des alertes fraude simples depuis une transaction',
  })
  @ApiBody({ type: CreateFraudAlertDto })
  @ApiOkResponse({ description: 'Alertes fraude créées (ou liste vide)' })
  @ApiNotFoundResponse({ description: 'Transaction introuvable' })
  @Post('alerts')
  createFromTransaction(
    @Body() dto: CreateFraudAlertDto,
  ): Promise<FraudAlertResponse[]> {
    return this.fraudService.createFromTransaction(dto);
  }

  @ApiOperation({ summary: 'Lister les alertes fraude' })
  @ApiOkResponse({ description: 'Liste des alertes fraude' })
  @Get('alerts')
  findAll(
    @Query() query: FraudAlertsQueryDto,
  ): Promise<PaginatedResponse<FraudAlertResponse>> {
    return this.fraudService.findAll(query);
  }

  @ApiOperation({ summary: 'Obtenir une alerte fraude par identifiant' })
  @ApiParam({ name: 'id', description: "Identifiant de l'alerte fraude", format: 'uuid' })
  @ApiOkResponse({ description: 'Alerte fraude trouvée' })
  @ApiNotFoundResponse({ description: 'Alerte fraude introuvable' })
  @Get('alerts/:id')
  findById(@Param('id') id: string): Promise<FraudAlertResponse> {
    return this.fraudService.findById(id);
  }

  @ApiOperation({ summary: 'Résoudre une alerte fraude' })
  @ApiParam({ name: 'id', description: "Identifiant de l'alerte fraude", format: 'uuid' })
  @ApiBody({ type: ResolveFraudAlertDto })
  @ApiOkResponse({ description: 'Alerte fraude résolue' })
  @ApiNotFoundResponse({ description: 'Alerte fraude introuvable' })
  @Patch('alerts/:id/resolve')
  resolveAlert(
    @Param('id') id: string,
    @Body() dto: ResolveFraudAlertDto,
  ): Promise<FraudAlertResponse> {
    return this.fraudService.resolveAlert(id, dto);
  }
}
