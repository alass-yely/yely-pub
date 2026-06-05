import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { DriverOrganizationMembership } from '../organizations/entities/driver-organization-membership.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { StationBrand } from '../station-brands/entities/station-brand.entity';
import { Station } from '../stations/entities/station.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Transaction,
      Station,
      StationBrand,
      Organization,
      DriverOrganizationMembership,
    ]),
  ],
  controllers: [AdminController],
  providers: [AdminService, AccountActiveGuard, RolesGuard],
})
export class AdminModule {}
