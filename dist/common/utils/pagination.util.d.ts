import { PaginatedResponse, PaginationMeta } from '../interfaces/paginated-response.interface';
export declare const buildPaginationMeta: (page: number, limit: number, totalItems: number) => PaginationMeta;
export declare const toPaginatedResponse: <T>(data: T[], page: number, limit: number, totalItems: number) => PaginatedResponse<T>;
