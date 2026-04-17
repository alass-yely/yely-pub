"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("@nestjs/config");
exports.default = (0, config_1.registerAs)('app', () => ({
    name: process.env.APP_NAME ?? 'YELY Backend V3',
    version: process.env.APP_VERSION ?? '1.0.0',
    prefix: process.env.APP_PREFIX ?? 'api/v1',
    port: Number.parseInt(process.env.PORT ?? '3000', 10),
}));
//# sourceMappingURL=app.config.js.map