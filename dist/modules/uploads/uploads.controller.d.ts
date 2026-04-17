import type { UploadPumpPhotoResponse, UploadedPumpPhotoFile } from './uploads.service';
import { UploadsService } from './uploads.service';
export declare class UploadsController {
    private readonly uploadsService;
    constructor(uploadsService: UploadsService);
    uploadPumpPhoto(file: UploadedPumpPhotoFile): UploadPumpPhotoResponse;
}
