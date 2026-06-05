import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthConfig } from '../../config/auth.config';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { NetworkLink } from '../network/entities/network-link.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { Pump } from '../stations/entities/pump.entity';
import { StationStaffAssignment } from '../stations/entities/station-staff-assignment.entity';
import { Station } from '../stations/entities/station.entity';
import { User } from '../users/entities/user.entity';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import type { StringValue } from 'ms';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const authConfig = configService.get<AuthConfig>('auth');
        if (!authConfig) {
          throw new Error('Auth configuration is missing');
        }

        return {
          secret: authConfig.accessSecret,
          signOptions: {
            expiresIn: authConfig.accessExpiresIn as StringValue,
          },
        };
      },
    }),
    TypeOrmModule.forFeature([
      User,
      NetworkLink,
      Organization,
      Station,
      Pump,
      StationStaffAssignment,
    ]),
    AuditLogsModule,
    UsersModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, AccountActiveGuard],
  exports: [AuthService],
})
export class AuthModule {}
