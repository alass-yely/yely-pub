import { CanActivate, ExecutionContext } from '@nestjs/common';
export declare class AccountActiveGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean;
}
