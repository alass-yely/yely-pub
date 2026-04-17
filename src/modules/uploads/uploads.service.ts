import { Injectable } from '@nestjs/common';
import { join } from 'path';

export type UploadPumpPhotoResponse = {
  filename: string;
  path: string;
  url: string;
  mimetype: string;
  size: number;
};

export type UploadedPumpPhotoFile = {
  filename: string;
  mimetype: string;
  size: number;
};

@Injectable()
export class UploadsService {
  savePumpPhoto(file: UploadedPumpPhotoFile): UploadPumpPhotoResponse {
    return {
      filename: file.filename,
      path: join('uploads', file.filename),
      url: this.buildPublicFileUrl(file.filename),
      mimetype: file.mimetype,
      size: file.size,
    };
  }

  buildPublicFileUrl(filename: string): string {
    return `/uploads/${filename}`;
  }
}
