"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeStationCode = void 0;
const normalizeStationCode = (value) => {
    return value.trim().replace(/\s+/g, '').toUpperCase();
};
exports.normalizeStationCode = normalizeStationCode;
//# sourceMappingURL=station-code.util.js.map