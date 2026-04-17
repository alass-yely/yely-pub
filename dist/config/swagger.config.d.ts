import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export interface SwaggerConfig {
    enabled: boolean;
    path: string;
}
declare const _default: (() => SwaggerConfig) & import("@nestjs/config").ConfigFactoryKeyHost<SwaggerConfig>;
export default _default;
export declare const setupSwagger: (app: INestApplication, configService: ConfigService) => void;
