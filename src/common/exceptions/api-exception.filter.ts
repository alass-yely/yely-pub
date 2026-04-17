import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

type ErrorBody = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  timestamp: string;
  path: string;
};

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const payload = this.buildErrorPayload(exception, status, request.url);
    this.logException(exception, status, request);

    response.status(status).json(payload);
  }

  private buildErrorPayload(
    exception: unknown,
    status: number,
    path: string,
  ): ErrorBody {
    let message = 'Internal server error';
    let details: unknown;

    if (exception instanceof HttpException) {
      const raw = exception.getResponse();
      if (typeof raw === 'string') {
        message = raw;
      } else if (raw && typeof raw === 'object') {
        const candidateMessage = (raw as { message?: unknown }).message;
        if (Array.isArray(candidateMessage)) {
          message = 'Request validation failed';
          details = candidateMessage;
        } else if (typeof candidateMessage === 'string') {
          message = candidateMessage;
        }

        const rawError = (raw as { error?: unknown }).error;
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

  private toErrorCode(status: number): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'BAD_REQUEST';
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED';
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return 'UNPROCESSABLE_ENTITY';
      default:
        return 'INTERNAL_SERVER_ERROR';
    }
  }

  private logException(
    exception: unknown,
    status: number,
    request: Request,
  ): void {
    const errorMessage =
      exception instanceof Error ? exception.message : 'Unknown exception';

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
}
