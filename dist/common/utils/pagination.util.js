"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toPaginatedResponse = exports.buildPaginationMeta = void 0;
const buildPaginationMeta = (page, limit, totalItems) => {
    const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);
    return {
        page,
        limit,
        totalItems,
        total: totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
    };
};
exports.buildPaginationMeta = buildPaginationMeta;
const toPaginatedResponse = (data, page, limit, totalItems) => ({
    data,
    meta: (0, exports.buildPaginationMeta)(page, limit, totalItems),
});
exports.toPaginatedResponse = toPaginatedResponse;
//# sourceMappingURL=pagination.util.js.map