import {
  PaginatedResponse,
  PaginationMeta,
} from '../interfaces/paginated-response.interface';

export const buildPaginationMeta = (
  page: number,
  limit: number,
  totalItems: number,
): PaginationMeta => {
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);

  return {
    page,
    limit,
    totalItems,
    total: totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  } as PaginationMeta;
};

export const toPaginatedResponse = <T>(
  data: T[],
  page: number,
  limit: number,
  totalItems: number,
): PaginatedResponse<T> => ({
  data,
  meta: buildPaginationMeta(page, limit, totalItems),
});
