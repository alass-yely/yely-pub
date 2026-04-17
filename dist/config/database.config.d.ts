import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSourceOptions } from 'typeorm';
type DatabaseEntities = NonNullable<DataSourceOptions['entities']>;
export declare const DATABASE_ENTITIES: DatabaseEntities;
export declare const DATABASE_MIGRATIONS: string[];
export interface DatabaseConfig {
    type: 'postgres';
    host: string;
    port: number;
    username: string;
    password: string;
    database: string;
    synchronize: false;
    autoLoadEntities: false;
    logging: boolean;
    entities: DatabaseEntities;
    migrations: string[];
}
export declare const createDatabaseConfig: (env: NodeJS.ProcessEnv) => DatabaseConfig;
declare const _default: (() => DatabaseConfig) & import("@nestjs/config").ConfigFactoryKeyHost<DatabaseConfig>;
export default _default;
export declare const toDataSourceOptions: (config: DatabaseConfig) => DataSourceOptions;
export declare const toTypeOrmOptions: (config: DatabaseConfig) => TypeOrmModuleOptions;
