import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { NotificationsListQueryDto } from './dto/notifications-list-query.dto';
import { NotificationResponse, NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    create(dto: CreateNotificationDto): Promise<NotificationResponse>;
    findAll(query: NotificationsListQueryDto): Promise<PaginatedResponse<NotificationResponse>>;
    findForUser(userId: string, query: NotificationsListQueryDto): Promise<PaginatedResponse<NotificationResponse>>;
    findById(id: string): Promise<NotificationResponse>;
    markAsRead(id: string): Promise<NotificationResponse>;
    markAsUnread(id: string): Promise<NotificationResponse>;
}
