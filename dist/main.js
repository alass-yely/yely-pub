"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const path_1 = require("path");
const app_module_1 = require("./app.module");
const api_exception_filter_1 = require("./common/exceptions/api-exception.filter");
const request_logging_interceptor_1 = require("./common/interceptors/request-logging.interceptor");
const success_response_interceptor_1 = require("./common/interceptors/success-response.interceptor");
const swagger_config_1 = require("./config/swagger.config");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const configService = app.get(config_1.ConfigService);
    const appConfig = configService.get('app');
    const appPrefix = appConfig?.prefix ?? 'api/v1';
    const appPort = appConfig?.port ?? 8000;
    app.enableCors({
        origin: true,
        credentials: true,
        methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
        optionsSuccessStatus: 204,
    });
    app.setGlobalPrefix(appPrefix);
    app.useStaticAssets((0, path_1.join)(process.cwd(), 'uploads'), {
        prefix: '/uploads/',
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    app.useGlobalInterceptors(new request_logging_interceptor_1.RequestLoggingInterceptor(), new success_response_interceptor_1.SuccessResponseInterceptor());
    app.useGlobalFilters(new api_exception_filter_1.ApiExceptionFilter());
    (0, swagger_config_1.setupSwagger)(app, configService);
    await app.listen(appPort);
    common_1.Logger.log(`Server started on http://localhost:${appPort}/${appPrefix}`, 'Bootstrap');
}
bootstrap();
//# sourceMappingURL=main.js.map