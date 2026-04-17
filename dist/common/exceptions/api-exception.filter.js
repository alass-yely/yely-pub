"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var ApiExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
let ApiExceptionFilter = ApiExceptionFilter_1 = class ApiExceptionFilter {
    logger = new common_1.Logger(ApiExceptionFilter_1.name);
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        const status = exception instanceof common_1.HttpException
            ? exception.getStatus()
            : common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        const payload = this.buildErrorPayload(exception, status, request.url);
        this.logException(exception, status, request);
        response.status(status).json(payload);
    }
    buildErrorPayload(exception, status, path) {
        let message = 'Internal server error';
        let details;
        if (exception instanceof common_1.HttpException) {
            const raw = exception.getResponse();
            if (typeof raw === 'string') {
                message = raw;
            }
            else if (raw && typeof raw === 'object') {
                const candidateMessage = raw.message;
                if (Array.isArray(candidateMessage)) {
                    message = 'Request validation failed';
                    details = candidateMessage;
                }
                else if (typeof candidateMessage === 'string') {
                    message = candidateMessage;
                }
                const rawError = raw.error;
                if (!details && rawError !== undefined) {
                    details = rawError;
                }
            }
        }
        return {
            success: false,
            error: {
                code: this.toErrorCode(status),
                message,
                ...(details !== undefined ? { details } : {}),
            },
            timestamp: new Date().toISOString(),
            path,
        };
    }
    toErrorCode(status) {
        switch (status) {
            case common_1.HttpStatus.BAD_REQUEST:
                return 'BAD_REQUEST';
            case common_1.HttpStatus.UNAUTHORIZED:
                return 'UNAUTHORIZED';
            case common_1.HttpStatus.FORBIDDEN:
                return 'FORBIDDEN';
            case common_1.HttpStatus.NOT_FOUND:
                return 'NOT_FOUND';
            case common_1.HttpStatus.CONFLICT:
                return 'CONFLICT';
            case common_1.HttpStatus.UNPROCESSABLE_ENTITY:
                return 'UNPROCESSABLE_ENTITY';
            default:
                return 'INTERNAL_SERVER_ERROR';
        }
    }
    logException(exception, status, request) {
        const errorMessage = exception instanceof Error ? exception.message : 'Unknown exception';
        const payload = {
            event: 'http_exception',
            method: request.method,
            path: request.url,
            statusCode: status,
            message: errorMessage,
        };
        if (status >= 500) {
            this.logger.error(JSON.stringify(payload));
            return;
        }
        this.logger.warn(JSON.stringify(payload));
    }
};
exports.ApiExceptionFilter = ApiExceptionFilter;
exports.ApiExceptionFilter = ApiExceptionFilter = ApiExceptionFilter_1 = __decorate([
    (0, common_1.Catch)()
], ApiExceptionFilter);
//# sourceMappingURL=api-exception.filter.js.map