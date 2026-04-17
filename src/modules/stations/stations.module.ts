import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { StationScopeGuard } from '../../common/guards/station-scope.guard';
import { AuditLog } from '../audit-logs/entities/audit-log.entity';
import { StationBrand } from '../station-brands/entities/station-brand.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { UsersModule } from '../users/users.module';
import { StationStaffAssignment } from './entities/station-staff-assignment.entity';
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
    ]),
    UsersModule,
  ],
  controllers: [StationsController],
  providers: [StationsService, AccountActiveGuard, RolesGuard, StationScopeGuard],
  exports: [StationsService],
})
export class StationsModule {}
