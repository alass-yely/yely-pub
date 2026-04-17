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
export declare class UploadsService {
    savePumpPhoto(file: UploadedPumpPhotoFile): UploadPumpPhotoResponse;
    buildPublicFileUrl(filename: string): string;
}
