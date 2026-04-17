import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(RequestLoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const httpContext = context.switchToHttp();
    const request = httpContext.getRequest<Request & { user?: { id?: string } }>();
    const response = httpContext.getResponse<Response>();
    const startedAt = Date.now();

    return next.handle().pipe(
      tap(() => {
        const durationMs = Date.now() - startedAt;
        this.logger.log(
          JSON.stringify({
            event: 'http_request',
            method: request.method,
            path: request.url,
            statusCode: response.statusCode,
            durationMs,
            userId: request.user?.id ?? null,
          }),
        );
      }),
      catchError((error: unknown) => {
        const durationMs = Date.now() - startedAt;
        const statusCode =
          typeof error === 'object' &&
          error !== null &&
          'status' in error &&
          typeof (error as { status: unknown }).status === 'number'
            ? (error as { status: number }).status
            : 500;

        const message =
          error instanceof Error ? error.message : 'Unhandled request error';

        this.logger.warn(
          JSON.stringify({
            event: 'http_request_error',
            method: request.method,
            path: request.url,
            statusCode,
            durationMs,
            userId: request.user?.id ?? null,
            message,
          }),
        );

        return throwError(() => error);
      }),
    );
  }
}
