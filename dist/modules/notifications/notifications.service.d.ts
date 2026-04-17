import { Repository } from 'typeorm';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { NotificationsListQueryDto } from './dto/notifications-list-query.dto';
import { Notification } from './entities/notification.entity';
type UserSummary = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: User['role'];
    status: User['status'];
};
export type NotificationResponse = {
    id: string;
    type: string;
    title: string;
    message: string;
    data: Record<string, unknown> | null;
    isRead: boolean;
    readAt: Date | null;
    user: UserSummary;
    createdAt: Date;
    updatedAt: Date;
};
export declare class NotificationsService {
    private readonly notificationsRepository;
    private readonly usersService;
    constructor(notificationsRepository: Repository<Notification>, usersService: UsersService);
    create(dto: CreateNotificationDto): Promise<NotificationResponse>;
    findAll(query: NotificationsListQueryDto): Promise<PaginatedResponse<NotificationResponse>>;
    findById(id: string): Promise<NotificationResponse>;
    findForUser(userId: string, query: NotificationsListQueryDto): Promise<PaginatedResponse<NotificationResponse>>;
    markAsRead(id: string): Promise<NotificationResponse>;
    markAsUnread(id: string): Promise<NotificationResponse>;
    notifyTransactionConfirmed(userId: string, reference: string): Promise<NotificationResponse>;
    notifyAccountActivated(userId: string): Promise<NotificationResponse>;
    private getUserOrThrow;
    private toResponse;
}
export {};
