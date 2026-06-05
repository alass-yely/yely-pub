"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizePhoneNumber = void 0;
const normalizePhoneNumber = (phone) => {
    const trimmed = phone.trim();
    const stripped = trimmed.replace(/[()\s-]/g, '');
    const noPlus = stripped.startsWith('+') ? stripped.slice(1) : stripped;
    const noInternationalPrefix = noPlus.startsWith('00')
        ? noPlus.slice(2)
        : noPlus;
    const digitsOnly = noInternationalPrefix.replace(/\D/g, '');
    if (digitsOnly.startsWith('225')) {
        return `+${digitsOnly}`;
    }
    return `+225${digitsOnly}`;
};
exports.normalizePhoneNumber = normalizePhoneNumber;
//# sourceMappingURL=phone.util.js.map