import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { ApiSuccessResponse } from '../interfaces/api-success-response.interface';
export declare class SuccessResponseInterceptor implements NestInterceptor<unknown, ApiSuccessResponse<unknown, unknown>> {
    intercept(_context: ExecutionContext, next: CallHandler<unknown>): Observable<ApiSuccessResponse<unknown, unknown>>;
}
