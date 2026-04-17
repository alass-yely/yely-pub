import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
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

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationsRepository: Repository<Notification>,
    private readonly usersService: UsersService,
  ) {}

  async create(dto: CreateNotificationDto): Promise<NotificationResponse> {
    await this.getUserOrThrow(dto.userId);

    const notification = this.notificationsRepository.create({
      userId: dto.userId,
      type: dto.type.trim(),
      title: dto.title.trim(),
      message: dto.message.trim(),
      data: dto.data ?? null,
      isRead: false,
      readAt: null,
    });

    await this.notificationsRepository.save(notification);
    return this.findById(notification.id);
  }

  async findAll(
    query: NotificationsListQueryDto,
  ): Promise<PaginatedResponse<NotificationResponse>> {
    const qb = this.notificationsRepository
      .createQueryBuilder('notification')
      .leftJoinAndSelect('notification.user', 'user')
      .orderBy('notification.createdAt', 'DESC');

    if (query.userId) {
      qb.andWhere('notification.userId = :userId', { userId: query.userId });
    }

    if (query.type?.trim()) {
      qb.andWhere('notification.type = :type', {
        type: query.type.trim(),
      });
    }

    if (typeof query.isRead === 'boolean') {
      qb.andWhere('notification.isRead = :isRead', { isRead: query.isRead });
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    const [notifications, totalItems] = await qb.getManyAndCount();
    const data = notifications.map((notification) => this.toResponse(notification));

    return toPaginatedResponse(data, query.page, query.limit, totalItems);
  }

  async findById(id: string): Promise<NotificationResponse> {
    const notification = await this.notificationsRepository.findOne({
      where: { id },
      relations: { user: true },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    return this.toResponse(notification);
  }

  async findForUser(
    userId: string,
    query: NotificationsListQueryDto,
  ): Promise<PaginatedResponse<NotificationResponse>> {
    await this.getUserOrThrow(userId);

    const qb = this.notificationsRepository
      .createQueryBuilder('notification')
      .leftJoinAndSelect('notification.user', 'user')
      .where('notification.userId = :userId', { userId })
      .orderBy('notification.createdAt', 'DESC');

    if (query.type?.trim()) {
      qb.andWhere('notification.type = :type', {
        type: query.type.trim(),
      });
    }

    if (typeof query.isRead === 'boolean') {
      qb.andWhere('notification.isRead = :isRead', { isRead: query.isRead });
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    const [notifications, totalItems] = await qb.getManyAndCount();
    const data = notifications.map((notification) => this.toResponse(notification));

    return toPaginatedResponse(data, query.page, query.limit, totalItems);
  }

  async markAsRead(id: string): Promise<NotificationResponse> {
    const notification = await this.notificationsRepository.findOne({
      where: { id },
    });
    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    notification.isRead = true;
    notification.readAt = new Date();
    await this.notificationsRepository.save(notification);

    return this.findById(id);
  }

  async markAsUnread(id: string): Promise<NotificationResponse> {
    const notification = await this.notificationsRepository.findOne({
      where: { id },
    });
    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    notification.isRead = false;
    notification.readAt = null;
    await this.notificationsRepository.save(notification);

    return this.findById(id);
  }

  async notifyTransactionConfirmed(
    userId: string,
    reference: string,
  ): Promise<NotificationResponse> {
    return this.create({
      userId,
      type: 'TRANSACTION_CONFIRMED',
      title: 'Transaction confirmée',
      message: `Votre transaction ${reference} est confirmée.`,
      data: { reference },
    });
  }

  async notifyAccountActivated(userId: string): Promise<NotificationResponse> {
    return this.create({
      userId,
      type: 'ACCOUNT_ACTIVATED',
      title: 'Compte activé',
      message: 'Votre compte YELY est maintenant actif.',
    });
  }

  private async getUserOrThrow(userId: string): Promise<User> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  private toResponse(notification: Notification): NotificationResponse {
    return {
      id: notification.id,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      data: notification.data,
      isRead: notification.isRead,
      readAt: notification.readAt,
      user: {
        id: notification.user.id,
        firstName: notification.user.firstName,
        lastName: notification.user.lastName,
        phone: notification.user.phone,
        role: notification.user.role,
        status: notification.user.status,
      },
      createdAt: notification.createdAt,
      updatedAt: notification.updatedAt,
    };
  }
}
