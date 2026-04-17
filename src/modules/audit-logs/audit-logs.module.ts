import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AuditLog } from './entities/audit-log.entity';
import { AuditLogsController } from './audit-logs.controller';
import { AuditLogsService } from './audit-logs.service';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog])],
  controllers: [AuditLogsController],
  providers: [AuditLogsService, AccountActiveGuard, RolesGuard],
  exports: [AuditLogsService],
})
export class AuditLogsModule {}
