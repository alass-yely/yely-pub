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
exports.NotificationsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const create_notification_dto_1 = require("./dto/create-notification.dto");
const mark_notification_read_dto_1 = require("./dto/mark-notification-read.dto");
const notifications_list_query_dto_1 = require("./dto/notifications-list-query.dto");
const notifications_service_1 = require("./notifications.service");
let NotificationsController = class NotificationsController {
    notificationsService;
    constructor(notificationsService) {
        this.notificationsService = notificationsService;
    }
    create(dto) {
        return this.notificationsService.create(dto);
    }
    findAll(query) {
        return this.notificationsService.findAll(query);
    }
    findForUser(userId, query) {
        return this.notificationsService.findForUser(userId, query);
    }
    findById(id) {
        return this.notificationsService.findById(id);
    }
    markAsRead(id) {
        return this.notificationsService.markAsRead(id);
    }
    markAsUnread(id) {
        return this.notificationsService.markAsUnread(id);
    }
};
exports.NotificationsController = NotificationsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Créer une notification interne' }),
    (0, swagger_1.ApiBody)({ type: create_notification_dto_1.CreateNotificationDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Notification créée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Utilisateur introuvable' }),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_notification_dto_1.CreateNotificationDto]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Lister les notifications' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Liste des notifications' }),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [notifications_list_query_dto_1.NotificationsListQueryDto]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: "Lister les notifications d'un utilisateur" }),
    (0, swagger_1.ApiParam)({ name: 'userId', description: "Identifiant de l'utilisateur", format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: "Notifications utilisateur retournées" }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Utilisateur introuvable' }),
    (0, common_1.Get)('users/:userId'),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, notifications_list_query_dto_1.NotificationsListQueryDto]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "findForUser", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir une notification par identifiant' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant de la notification', format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Notification trouvée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Notification introuvable' }),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "findById", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Marquer une notification comme lue' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant de la notification', format: 'uuid' }),
    (0, swagger_1.ApiBody)({ type: mark_notification_read_dto_1.MarkNotificationReadDto, required: false }),
    (0, swagger_1.ApiOkResponse)({ description: 'Notification marquée comme lue' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Notification introuvable' }),
    (0, common_1.Patch)(':id/read'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "markAsRead", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Marquer une notification comme non lue' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Identifiant de la notification', format: 'uuid' }),
    (0, swagger_1.ApiBody)({ type: mark_notification_read_dto_1.MarkNotificationReadDto, required: false }),
    (0, swagger_1.ApiOkResponse)({ description: 'Notification marquée comme non lue' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Notification introuvable' }),
    (0, common_1.Patch)(':id/unread'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "markAsUnread", null);
exports.NotificationsController = NotificationsController = __decorate([
    (0, swagger_1.ApiTags)('Notifications'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('notifications'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'Accès réservé à YELY_ADMIN' }),
    __metadata("design:paramtypes", [notifications_service_1.NotificationsService])
], NotificationsController);
//# sourceMappingURL=notifications.controller.js.map