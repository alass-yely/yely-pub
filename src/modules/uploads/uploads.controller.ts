import {
  BadRequestException,
  Controller,
  HttpStatus,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { randomUUID } from 'crypto';
import { mkdirSync } from 'fs';
import { extname, join } from 'path';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { ParseFilePipeBuilder } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import type {
  UploadPumpPhotoResponse,
  UploadedPumpPhotoFile,
} from './uploads.service';
import { UploadsService } from './uploads.service';

const UPLOADS_DIR = join(process.cwd(), 'uploads');

const ensureUploadsDirectoryExists = (): void => {
  mkdirSync(UPLOADS_DIR, { recursive: true });
};

const ALLOWED_PUMP_PHOTO_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const normalizeExtension = (mimetype: string, originalName: string): string => {
  if (mimetype === 'image/jpeg') {
    return '.jpg';
  }

  if (mimetype === 'image/png') {
    return '.png';
  }

  if (mimetype === 'image/webp') {
    return '.webp';
  }

  const fallback = extname(originalName).toLowerCase();
  return fallback || '.bin';
};

@ApiTags('Uploads')
@ApiBearerAuth()
@Controller('uploads')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @ApiOperation({ summary: 'Uploader une photo pompe' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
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
  })
  @ApiOkResponse({ description: 'Photo pompe uploadée avec succès' })
  @ApiBadRequestResponse({
    description: 'Fichier manquant, type invalide ou taille invalide',
  })
  @ApiForbiddenResponse({
    description: 'Opération réservée à CASHIER, STATION_MANAGER ou YELY_ADMIN',
  })
  @Roles(UserRole.CASHIER, UserRole.STATION_MANAGER, UserRole.YELY_ADMIN)
  @UseInterceptors(
    FileInterceptor('file', {
      fileFilter: (_req, file, cb) => {
        if (!ALLOWED_PUMP_PHOTO_MIME_TYPES.has(file.mimetype)) {
          cb(
            new BadRequestException(
              'Only JPEG, PNG and WEBP images are allowed',
            ),
            false,
          );
          return;
        }

        cb(null, true);
      },
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          ensureUploadsDirectoryExists();
          cb(null, UPLOADS_DIR);
        },
        filename: (_req, file, cb) => {
          const extension = normalizeExtension(file.mimetype, file.originalname);
          cb(null, `${Date.now()}-${randomUUID()}${extension}`);
        },
      }),
    }),
  )
  @Post('pump-photo')
  uploadPumpPhoto(
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addMaxSizeValidator({ maxSize: 5 * 1024 * 1024 })
        .build({
          fileIsRequired: true,
          errorHttpStatusCode: HttpStatus.BAD_REQUEST,
        }),
    )
    file: UploadedPumpPhotoFile,
  ): UploadPumpPhotoResponse {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    return this.uploadsService.savePumpPhoto(file);
  }
}
