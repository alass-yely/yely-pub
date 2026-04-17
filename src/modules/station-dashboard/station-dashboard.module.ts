import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Transaction } from '../transactions/entities/transaction.entity';
import { StationStaffAssignment } from '../stations/entities/station-staff-assignment.entity';
import { Station } from '../stations/entities/station.entity';
import { StationDashboardController } from './station-dashboard.controller';
import { StationDashboardService } from './station-dashboard.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Station, StationStaffAssignment, Transaction]),
  ],
  controllers: [StationDashboardController],
  providers: [StationDashboardService, AccountActiveGuard, RolesGuard],
})
export class StationDashboardModule {}
