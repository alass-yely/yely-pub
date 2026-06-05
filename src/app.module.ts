import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import appConfig from './config/app.config';
import authConfig from './config/auth.config';
import databaseConfig, {
  DatabaseConfig,
  toTypeOrmOptions,
} from './config/database.config';
import { AuthModule } from './modules/auth/auth.module';
import { AdminModule } from './modules/admin/admin.module';
import { AuditLogsModule } from './modules/audit-logs/audit-logs.module';
import { CashbackModule } from './modules/cashback/cashback.module';
import { CashiersModule } from './modules/cashiers/cashiers.module';
import { DriversModule } from './modules/drivers/drivers.module';
import { FraudModule } from './modules/fraud/fraud.module';
import { KycModule } from './modules/kyc/kyc.module';
import { NetworkModule } from './modules/network/network.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { OrganizationDashboardModule } from './modules/organization-dashboard/organization-dashboard.module';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { StaffModule } from './modules/staff/staff.module';
import { StationDashboardModule } from './modules/station-dashboard/station-dashboard.module';
import { StationBrandsModule } from './modules/station-brands/station-brands.module';
import { StationsModule } from './modules/stations/stations.module';
import { TransactionsModule } from './modules/transactions/transactions.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { UsersModule } from './modules/users/users.module';
import { validateEnv } from './config/env.validation';
import redisConfig from './config/redis.config';
import swaggerConfig from './config/swagger.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
      validate: validateEnv,
      load: [appConfig, authConfig, databaseConfig, redisConfig, swaggerConfig],
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const database = configService.get<DatabaseConfig>('database');

        if (!database) {
          throw new Error('Database configuration is missing');
        }

        return toTypeOrmOptions(database);
      },
    }),
    UsersModule,
    AuthModule,
    AdminModule,
    AuditLogsModule,
    DriversModule,
    FraudModule,
    KycModule,
    NotificationsModule,
    NetworkModule,
    OrganizationDashboardModule,
    OrganizationsModule,
    StaffModule,
    StationDashboardModule,
    StationBrandsModule,
    StationsModule,
    TransactionsModule,
    CashbackModule,
    CashiersModule,
    UploadsModule,
  ],
})
export class AppModule {}
