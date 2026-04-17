import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { Organization } from '../organizations/entities/organization.entity';
import { Station } from '../stations/entities/station.entity';
import { User } from '../users/entities/user.entity';
import { Transaction } from './entities/transaction.entity';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Transaction, User, Station, Organization]),
    AuditLogsModule,
  ],
  controllers: [TransactionsController],
  providers: [TransactionsService, AccountActiveGuard, RolesGuard],
  exports: [TransactionsService],
})
export class TransactionsModule {}
