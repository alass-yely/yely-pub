import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiSuccessResponse } from '../interfaces/api-success-response.interface';
import { toApiSuccessResponse } from '../utils/api-response.util';

@Injectable()
export class SuccessResponseInterceptor
  implements NestInterceptor<unknown, ApiSuccessResponse<unknown, unknown>>
{
  intercept(
    _context: ExecutionContext,
    next: CallHandler<unknown>,
  ): Observable<ApiSuccessResponse<unknown, unknown>> {
    return next
      .handle()
      .pipe(map((payload) => toApiSuccessResponse(payload)));
  }
}
