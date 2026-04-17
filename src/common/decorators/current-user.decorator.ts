import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { CurrentUser as CurrentUserInterface } from '../interfaces/current-user.interface';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): CurrentUserInterface => {
    const request = ctx
      .switchToHttp()
      .getRequest<{ user: CurrentUserInterface }>();
    return request.user;
  },
);
