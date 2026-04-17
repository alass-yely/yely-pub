import { ApiSuccessResponse } from '../interfaces/api-success-response.interface';

type PaginatedPayload = {
  data: unknown;
  meta: unknown;
};

type GenericObject = Record<string, unknown>;

const isObject = (value: unknown): value is GenericObject =>
  typeof value === 'object' && value !== null;

const hasOwn = (value: GenericObject, key: string): boolean =>
  Object.prototype.hasOwnProperty.call(value, key);

const isAlreadySuccessEnvelope = (
  payload: unknown,
): payload is ApiSuccessResponse<unknown, unknown> => {
  if (!isObject(payload)) {
    return false;
  }

  return hasOwn(payload, 'success') && payload.success === true && hasOwn(payload, 'data');
};

const isPaginatedPayload = (payload: unknown): payload is PaginatedPayload => {
  if (!isObject(payload)) {
    return false;
  }

  return hasOwn(payload, 'data') && hasOwn(payload, 'meta');
};

export const toApiSuccessResponse = (
  payload: unknown,
): ApiSuccessResponse<unknown, unknown> => {
  if (isAlreadySuccessEnvelope(payload)) {
    return payload;
  }

  if (isPaginatedPayload(payload)) {
    return {
      success: true,
      data: payload.data,
      meta: payload.meta,
    };
  }

  return {
    success: true,
    data: payload ?? null,
  };
};
