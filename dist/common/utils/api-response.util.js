"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toApiSuccessResponse = void 0;
const isObject = (value) => typeof value === 'object' && value !== null;
const hasOwn = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const isAlreadySuccessEnvelope = (payload) => {
    if (!isObject(payload)) {
        return false;
    }
    return hasOwn(payload, 'success') && payload.success === true && hasOwn(payload, 'data');
};
const isPaginatedPayload = (payload) => {
    if (!isObject(payload)) {
        return false;
    }
    return hasOwn(payload, 'data') && hasOwn(payload, 'meta');
};
const toApiSuccessResponse = (payload) => {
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
exports.toApiSuccessResponse = toApiSuccessResponse;
//# sourceMappingURL=api-response.util.js.map