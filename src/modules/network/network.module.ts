import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { DriverOrganizationMembership } from '../organizations/entities/driver-organization-membership.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { NetworkAffiliationsController } from './network-affiliations.controller';
import { NetworkController } from './network.controller';
import { NetworkPublicController } from './network-public.controller';
import { NetworkService } from './network.service';
import { NetworkLink } from './entities/network-link.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      NetworkLink,
      User,
      Organization,
      DriverOrganizationMembership,
      Transaction,
    ]),
  ],
  controllers: [
    NetworkController,
    NetworkAffiliationsController,
    NetworkPublicController,
  ],
  providers: [NetworkService, AccountActiveGuard, RolesGuard],
  exports: [NetworkService],
})
export class NetworkModule {}
