"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const pagination_util_1 = require("../../common/utils/pagination.util");
const users_service_1 = require("../users/users.service");
const notification_entity_1 = require("./entities/notification.entity");
let NotificationsService = class NotificationsService {
    notificationsRepository;
    usersService;
    constructor(notificationsRepository, usersService) {
        this.notificationsRepository = notificationsRepository;
        this.usersService = usersService;
    }
    async create(dto) {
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
    async findAll(query) {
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
        return (0, pagination_util_1.toPaginatedResponse)(data, query.page, query.limit, totalItems);
    }
    async findById(id) {
        const notification = await this.notificationsRepository.findOne({
            where: { id },
            relations: { user: true },
        });
        if (!notification) {
            throw new common_1.NotFoundException('Notification not found');
        }
        return this.toResponse(notification);
    }
    async findForUser(userId, query) {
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
        return (0, pagination_util_1.toPaginatedResponse)(data, query.page, query.limit, totalItems);
    }
    async markAsRead(id) {
        const notification = await this.notificationsRepository.findOne({
            where: { id },
        });
        if (!notification) {
            throw new common_1.NotFoundException('Notification not found');
        }
        notification.isRead = true;
        notification.readAt = new Date();
        await this.notificationsRepository.save(notification);
        return this.findById(id);
    }
    async markAsUnread(id) {
        const notification = await this.notificationsRepository.findOne({
            where: { id },
        });
        if (!notification) {
            throw new common_1.NotFoundException('Notification not found');
        }
        notification.isRead = false;
        notification.readAt = null;
        await this.notificationsRepository.save(notification);
        return this.findById(id);
    }
    async notifyTransactionConfirmed(userId, reference) {
        return this.create({
            userId,
            type: 'TRANSACTION_CONFIRMED',
            title: 'Transaction confirmée',
            message: `Votre transaction ${reference} est confirmée.`,
            data: { reference },
        });
    }
    async notifyAccountActivated(userId) {
        return this.create({
            userId,
            type: 'ACCOUNT_ACTIVATED',
            title: 'Compte activé',
            message: 'Votre compte YELY est maintenant actif.',
        });
    }
    async getUserOrThrow(userId) {
        const user = await this.usersService.findById(userId);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    toResponse(notification) {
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
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_entity_1.Notification)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        users_service_1.UsersService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map