import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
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
import { AuditLogsQueryDto } from './dto/audit-logs-query.dto';
import { AuditLogResponse, AuditLogsService } from './audit-logs.service';

@ApiTags('AuditLogs')
@ApiBearerAuth()
@Controller('audit-logs')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.YELY_ADMIN)
@ApiForbiddenResponse({ description: 'Accès réservé à YELY_ADMIN' })
export class AuditLogsController {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @ApiOperation({ summary: "Lister les logs d'audit" })
  @ApiOkResponse({ description: "Liste des logs d'audit" })
  @Get()
  findAll(
    @Query() query: AuditLogsQueryDto,
  ): Promise<PaginatedResponse<AuditLogResponse>> {
    return this.auditLogsService.findAll(query);
  }

  @ApiOperation({ summary: "Obtenir un log d'audit par identifiant" })
  @ApiParam({ name: 'id', description: "Identifiant du log d'audit", format: 'uuid' })
  @ApiOkResponse({ description: "Log d'audit trouvé" })
  @ApiNotFoundResponse({ description: "Log d'audit introuvable" })
  @Get(':id')
  findById(@Param('id') id: string): Promise<AuditLogResponse> {
    return this.auditLogsService.findById(id);
  }
}
