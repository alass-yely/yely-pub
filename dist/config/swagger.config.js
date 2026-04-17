"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupSwagger = void 0;
const config_1 = require("@nestjs/config");
const swagger_1 = require("@nestjs/swagger");
const isEnabled = (value) => value?.toLowerCase() === 'true';
exports.default = (0, config_1.registerAs)('swagger', () => ({
    enabled: isEnabled(process.env.SWAGGER_ENABLED),
    path: process.env.SWAGGER_PATH ?? 'docs',
}));
const setupSwagger = (app, configService) => {
    const swaggerConfig = configService.get('swagger');
    if (!swaggerConfig?.enabled) {
        return;
    }
    const appConfig = configService.get('app');
    const documentConfig = new swagger_1.DocumentBuilder()
        .setTitle(appConfig?.name ?? 'YELY Backend V3 API')
        .setDescription([
        'API officielle YELY Backend V3 (MVP mobile-first).',
        'Scope: auth, users, drivers, stations, organizations, transactions, cashback, network, admin, fraude, KYC, notifications, audit logs.',
        'Réponses de succès standardisées: { success: true, data, meta? }.',
    ].join(' '))
        .setVersion(appConfig?.version ?? '1.0.0')
        .addBearerAuth({
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT access token. Format: Bearer <token>',
    }, 'bearer')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, documentConfig);
    swagger_1.SwaggerModule.setup(swaggerConfig.path, app, document);
};
exports.setupSwagger = setupSwagger;
//# sourceMappingURL=swagger.config.js.map