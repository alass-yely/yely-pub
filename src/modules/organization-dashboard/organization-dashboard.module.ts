import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { DriverOrganizationMembership } from '../organizations/entities/driver-organization-membership.entity';
import { OrganizationStaffAssignment } from '../organizations/entities/organization-staff-assignment.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { OrganizationDashboardController } from './organization-dashboard.controller';
import { OrganizationDashboardService } from './organization-dashboard.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Organization,
      DriverOrganizationMembership,
      OrganizationStaffAssignment,
      Transaction,
    ]),
  ],
  controllers: [OrganizationDashboardController],
  providers: [OrganizationDashboardService, AccountActiveGuard, RolesGuard],
})
export class OrganizationDashboardModule {}
