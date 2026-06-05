import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { StartStationWorkSessionDto } from './dto/start-station-work-session.dto';
import {
  StationWorkSessionResponse,
  StationWorkSessionsService,
} from './station-work-sessions.service';

@ApiTags('Station Work Sessions')
@ApiBearerAuth()
@Controller('stations/me/work-sessions')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.CASHIER)
export class StationWorkSessionsController {
  constructor(
    private readonly stationWorkSessionsService: StationWorkSessionsService,
  ) {}

  @ApiOperation({ summary: 'Démarrer une session de travail CASHIER' })
  @ApiOkResponse({ description: 'Session ouverte' })
  @ApiBadRequestResponse({ description: 'Payload invalide' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiConflictResponse({
    description:
      'Cashier already has an open work session / Pump already has an open work session',
  })
  @Post('start')
  startWorkSession(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Body() dto: StartStationWorkSessionDto,
  ): Promise<StationWorkSessionResponse> {
    return this.stationWorkSessionsService.startWorkSession(currentUser, dto);
  }

  @ApiOperation({
    summary:
      'Récupérer la session OPEN courante du CASHIER (session + mustSelectPump)',
  })
  @ApiOkResponse({
    description:
      'Retourne { session, mustSelectPump }. Si session stale (>18h), isStale=true sans fermeture automatique.',
  })
  @Get('current')
  getCurrentWorkSession(@CurrentUser() currentUser: CurrentUserInterface) {
    return this.stationWorkSessionsService.getCurrentWorkSession(currentUser);
  }

  @ApiOperation({
    summary: 'Fermer manuellement une session de travail CASHIER',
  })
  @ApiOkResponse({ description: 'Session fermée' })
  @ApiConflictResponse({ description: 'Work session is not open' })
  @Post(':sessionId/close')
  closeWorkSession(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Param('sessionId') sessionId: string,
  ): Promise<StationWorkSessionResponse> {
    return this.stationWorkSessionsService.closeWorkSession(
      currentUser,
      sessionId,
    );
  }
}
