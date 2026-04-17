import { INestApplication } from '@nestjs/common';
import { ConfigService, registerAs } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppConfig } from './app.config';

export interface SwaggerConfig {
  enabled: boolean;
  path: string;
}

const isEnabled = (value: string | undefined): boolean =>
  value?.toLowerCase() === 'true';

export default registerAs(
  'swagger',
  (): SwaggerConfig => ({
    enabled: isEnabled(process.env.SWAGGER_ENABLED),
    path: process.env.SWAGGER_PATH ?? 'docs',
  }),
);

export const setupSwagger = (
  app: INestApplication,
  configService: ConfigService,
): void => {
  const swaggerConfig = configService.get<SwaggerConfig>('swagger');

  if (!swaggerConfig?.enabled) {
    return;
  }

  const appConfig = configService.get<AppConfig>('app');

  const documentConfig = new DocumentBuilder()
    .setTitle(appConfig?.name ?? 'YELY Backend V3 API')
    .setDescription(
      [
        'API officielle YELY Backend V3 (MVP mobile-first).',
        'Scope: auth, users, drivers, stations, organizations, transactions, cashback, network, admin, fraude, KYC, notifications, audit logs.',
        'Réponses de succès standardisées: { success: true, data, meta? }.',
      ].join(' '),
    )
    .setVersion(appConfig?.version ?? '1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT access token. Format: Bearer <token>',
      },
      'bearer',
    )
    .build();

  const document = SwaggerModule.createDocument(app, documentConfig);
  SwaggerModule.setup(swaggerConfig.path, app, document);
};
