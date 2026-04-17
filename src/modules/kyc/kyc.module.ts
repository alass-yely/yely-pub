import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { Organization } from '../organizations/entities/organization.entity';
import { Station } from '../stations/entities/station.entity';
import { KycController } from './kyc.controller';
import { KycService } from './kyc.service';
import { KycRecord } from './entities/kyc-record.entity';

@Module({
  imports: [TypeOrmModule.forFeature([KycRecord, Station, Organization]), AuditLogsModule],
  controllers: [KycController],
  providers: [KycService, AccountActiveGuard, RolesGuard],
  exports: [KycService],
})
export class KycModule {}
