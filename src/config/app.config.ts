import { registerAs } from '@nestjs/config';

export interface AppConfig {
  name: string;
  version: string;
  prefix: string;
  port: number;
}

export default registerAs(
  'app',
  (): AppConfig => ({
    name: process.env.APP_NAME ?? 'YELY Backend V3',
    version: process.env.APP_VERSION ?? '1.0.0',
    prefix: process.env.APP_PREFIX ?? 'api/v1',
    port: Number.parseInt(process.env.PORT ?? '3000', 10),
  }),
);
