import { ConfigService } from '@nestjs/config';
import { Strategy } from 'passport-jwt';
import type { CurrentUser } from '../../common/interfaces/current-user.interface';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly configService;
    constructor(configService: ConfigService);
    validate(payload: JwtPayload): CurrentUser;
    private static getAuthConfig;
}
export {};
