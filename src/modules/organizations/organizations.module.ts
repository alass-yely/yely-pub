import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { OrganizationScopeGuard } from '../../common/guards/organization-scope.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AuditLog } from '../audit-logs/entities/audit-log.entity';
import { UsersModule } from '../users/users.module';
import { OrganizationStaffAssignment } from './entities/organization-staff-assignment.entity';
import { OrganizationLead } from './entities/organization-lead.entity';
import { Organization } from './entities/organization.entity';
import { OrganizationsPublicController } from './organizations-public.controller';
import { OrganizationsController } from './organizations.controller';
import { OrganizationsService } from './organizations.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Organization,
      OrganizationStaffAssignment,
      OrganizationLead,
      AuditLog,
    ]),
    UsersModule,
  ],
  controllers: [OrganizationsController, OrganizationsPublicController],
  providers: [
    OrganizationsService,
    AccountActiveGuard,
    RolesGuard,
    OrganizationScopeGuard,
  ],
  exports: [OrganizationsService],
})
export class OrganizationsModule {}
