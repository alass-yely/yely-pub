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
exports.UploadsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const crypto_1 = require("crypto");
const fs_1 = require("fs");
const path_1 = require("path");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const common_2 = require("@nestjs/common");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const uploads_service_1 = require("./uploads.service");
const UPLOADS_DIR = (0, path_1.join)(process.cwd(), 'uploads');
const ensureUploadsDirectoryExists = () => {
    (0, fs_1.mkdirSync)(UPLOADS_DIR, { recursive: true });
};
const ALLOWED_PUMP_PHOTO_MIME_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
]);
const normalizeExtension = (mimetype, originalName) => {
    if (mimetype === 'image/jpeg') {
        return '.jpg';
    }
    if (mimetype === 'image/png') {
        return '.png';
    }
    if (mimetype === 'image/webp') {
        return '.webp';
    }
    const fallback = (0, path_1.extname)(originalName).toLowerCase();
    return fallback || '.bin';
};
let UploadsController = class UploadsController {
    uploadsService;
    constructor(uploadsService) {
        this.uploadsService = uploadsService;
    }
    uploadPumpPhoto(file) {
        if (!file) {
            throw new common_1.BadRequestException('File is required');
        }
        return this.uploadsService.savePumpPhoto(file);
    }
};
exports.UploadsController = UploadsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Uploader une photo pompe' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
            required: ['file'],
        },
    }),
    (0, swagger_1.ApiOkResponse)({ description: 'Photo pompe uploadée avec succès' }),
    (0, swagger_1.ApiBadRequestResponse)({
        description: 'Fichier manquant, type invalide ou taille invalide',
    }),
    (0, swagger_1.ApiForbiddenResponse)({
        description: 'Opération réservée à CASHIER, STATION_MANAGER ou YELY_ADMIN',
    }),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.CASHIER, user_role_enum_1.UserRole.STATION_MANAGER, user_role_enum_1.UserRole.YELY_ADMIN),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        fileFilter: (_req, file, cb) => {
            if (!ALLOWED_PUMP_PHOTO_MIME_TYPES.has(file.mimetype)) {
                cb(new common_1.BadRequestException('Only JPEG, PNG and WEBP images are allowed'), false);
                return;
            }
            cb(null, true);
        },
        storage: (0, multer_1.diskStorage)({
            destination: (_req, _file, cb) => {
                ensureUploadsDirectoryExists();
                cb(null, UPLOADS_DIR);
            },
            filename: (_req, file, cb) => {
                const extension = normalizeExtension(file.mimetype, file.originalname);
                cb(null, `${Date.now()}-${(0, crypto_1.randomUUID)()}${extension}`);
            },
        }),
    })),
    (0, common_1.Post)('pump-photo'),
    __param(0, (0, common_1.UploadedFile)(new common_2.ParseFilePipeBuilder()
        .addMaxSizeValidator({ maxSize: 5 * 1024 * 1024 })
        .build({
        fileIsRequired: true,
        errorHttpStatusCode: common_1.HttpStatus.BAD_REQUEST,
    }))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Object)
], UploadsController.prototype, "uploadPumpPhoto", null);
exports.UploadsController = UploadsController = __decorate([
    (0, swagger_1.ApiTags)('Uploads'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('uploads'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [uploads_service_1.UploadsService])
], UploadsController);
//# sourceMappingURL=uploads.controller.js.map