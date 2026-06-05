"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizePumpCode = void 0;
const normalizePumpCode = (pumpCode) => {
    return pumpCode
        .trim()
        .replace(/\s+/g, '')
        .replace(/_/g, '-')
        .replace(/[^A-Za-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .toUpperCase();
};
exports.normalizePumpCode = normalizePumpCode;
//# sourceMappingURL=pump.util.js.map