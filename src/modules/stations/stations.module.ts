import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { StationScopeGuard } from '../../common/guards/station-scope.guard';
import { AuditLog } from '../audit-logs/entities/audit-log.entity';
import { StationBrand } from '../station-brands/entities/station-brand.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { UsersModule } from '../users/users.module';
import { AdminStationsController } from './admin-stations.controller';
import { StationManagersController } from './station-managers.controller';
import { StationManagersService } from './station-managers.service';
import { StationCashiersController } from './station-cashiers.controller';
import { StationCashiersService } from './station-cashiers.service';
import { StationPumpsController } from './station-pumps.controller';
import { StationPumpsService } from './station-pumps.service';
import { StationWorkSessionsController } from './station-work-sessions.controller';
import { StationWorkSessionsService } from './station-work-sessions.service';
import { StationStaffAssignment } from './entities/station-staff-assignment.entity';
import { Pump } from './entities/pump.entity';
import { StationWorkSession } from './entities/station-work-session.entity';
import { Station } from './entities/station.entity';
import { StationsController } from './stations.controller';
import { StationsService } from './stations.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Station,
      StationBrand,
      Transaction,
      StationStaffAssignment,
      AuditLog,
      User,
      Pump,
      StationWorkSession,
    ]),
    UsersModule,
  ],
  controllers: [
    StationsController,
    AdminStationsController,
    StationManagersController,
    StationCashiersController,
    StationPumpsController,
    StationWorkSessionsController,
  ],
  providers: [
    StationsService,
    StationManagersService,
    StationCashiersService,
    StationPumpsService,
    StationWorkSessionsService,
    AccountActiveGuard,
    RolesGuard,
    StationScopeGuard,
  ],
  exports: [StationsService, StationWorkSessionsService],
})
export class StationsModule {}
