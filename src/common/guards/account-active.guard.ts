import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { AccountStatus } from '../enums/account-status.enum';
import type { CurrentUser } from '../interfaces/current-user.interface';

@Injectable()
export class AccountActiveGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{ user?: CurrentUser }>();
    const user = request.user;

    if (!user) {
      return true;
    }

    if (user.status !== AccountStatus.ACTIVE) {
      throw new ForbiddenException('Account is not active');
    }

    return true;
  }
}
