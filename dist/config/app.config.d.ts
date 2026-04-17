export interface AppConfig {
    name: string;
    version: string;
    prefix: string;
    port: number;
}
declare const _default: (() => AppConfig) & import("@nestjs/config").ConfigFactoryKeyHost<AppConfig>;
export default _default;
