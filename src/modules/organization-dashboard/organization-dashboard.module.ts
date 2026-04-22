import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { DriverOrganizationMembership } from '../organizations/entities/driver-organization-membership.entity';
import { OrganizationStaffAssignment } from '../organizations/entities/organization-staff-assignment.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { OrganizationDashboardController } from './organization-dashboard.controller';
import { OrganizationDashboardService } from './organization-dashboard.service';
import { OrganizationsMeController } from './organizations-me.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Organization,
      User,
      DriverOrganizationMembership,
      OrganizationStaffAssignment,
      Transaction,
    ]),
  ],
  controllers: [OrganizationDashboardController, OrganizationsMeController],
  providers: [OrganizationDashboardService, AccountActiveGuard, RolesGuard],
})
export class OrganizationDashboardModule {}
