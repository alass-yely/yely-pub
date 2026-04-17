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
import { CreateNotificationDto } from './dto/create-notification.dto';
import { MarkNotificationReadDto } from './dto/mark-notification-read.dto';
import { NotificationsListQueryDto } from './dto/notifications-list-query.dto';
import {
  NotificationResponse,
  NotificationsService,
} from './notifications.service';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.YELY_ADMIN)
@ApiForbiddenResponse({ description: 'Accès réservé à YELY_ADMIN' })
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @ApiOperation({ summary: 'Créer une notification interne' })
  @ApiBody({ type: CreateNotificationDto })
  @ApiOkResponse({ description: 'Notification créée' })
  @ApiNotFoundResponse({ description: 'Utilisateur introuvable' })
  @Post()
  create(@Body() dto: CreateNotificationDto): Promise<NotificationResponse> {
    return this.notificationsService.create(dto);
  }

  @ApiOperation({ summary: 'Lister les notifications' })
  @ApiOkResponse({ description: 'Liste des notifications' })
  @Get()
  findAll(
    @Query() query: NotificationsListQueryDto,
  ): Promise<PaginatedResponse<NotificationResponse>> {
    return this.notificationsService.findAll(query);
  }

  @ApiOperation({ summary: "Lister les notifications d'un utilisateur" })
  @ApiParam({ name: 'userId', description: "Identifiant de l'utilisateur", format: 'uuid' })
  @ApiOkResponse({ description: "Notifications utilisateur retournées" })
  @ApiNotFoundResponse({ description: 'Utilisateur introuvable' })
  @Get('users/:userId')
  findForUser(
    @Param('userId') userId: string,
    @Query() query: NotificationsListQueryDto,
  ): Promise<PaginatedResponse<NotificationResponse>> {
    return this.notificationsService.findForUser(userId, query);
  }

  @ApiOperation({ summary: 'Obtenir une notification par identifiant' })
  @ApiParam({ name: 'id', description: 'Identifiant de la notification', format: 'uuid' })
  @ApiOkResponse({ description: 'Notification trouvée' })
  @ApiNotFoundResponse({ description: 'Notification introuvable' })
  @Get(':id')
  findById(@Param('id') id: string): Promise<NotificationResponse> {
    return this.notificationsService.findById(id);
  }

  @ApiOperation({ summary: 'Marquer une notification comme lue' })
  @ApiParam({ name: 'id', description: 'Identifiant de la notification', format: 'uuid' })
  @ApiBody({ type: MarkNotificationReadDto, required: false })
  @ApiOkResponse({ description: 'Notification marquée comme lue' })
  @ApiNotFoundResponse({ description: 'Notification introuvable' })
  @Patch(':id/read')
  markAsRead(@Param('id') id: string): Promise<NotificationResponse> {
    return this.notificationsService.markAsRead(id);
  }

  @ApiOperation({ summary: 'Marquer une notification comme non lue' })
  @ApiParam({ name: 'id', description: 'Identifiant de la notification', format: 'uuid' })
  @ApiBody({ type: MarkNotificationReadDto, required: false })
  @ApiOkResponse({ description: 'Notification marquée comme non lue' })
  @ApiNotFoundResponse({ description: 'Notification introuvable' })
  @Patch(':id/unread')
  markAsUnread(@Param('id') id: string): Promise<NotificationResponse> {
    return this.notificationsService.markAsUnread(id);
  }
}
