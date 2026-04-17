import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Organization } from '../organizations/entities/organization.entity';
import { OrganizationStaffAssignment } from '../organizations/entities/organization-staff-assignment.entity';
import { Station } from '../stations/entities/station.entity';
import { StationStaffAssignment } from '../stations/entities/station-staff-assignment.entity';
import { UsersModule } from '../users/users.module';
import { StaffController } from './staff.controller';
import { StaffService } from './staff.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      StationStaffAssignment,
      OrganizationStaffAssignment,
      Station,
      Organization,
    ]),
    UsersModule,
  ],
  controllers: [StaffController],
  providers: [StaffService, AccountActiveGuard, RolesGuard],
  exports: [StaffService],
})
export class StaffModule {}
