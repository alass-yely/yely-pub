import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Transaction } from '../transactions/entities/transaction.entity';
import { FraudController } from './fraud.controller';
import { FraudService } from './fraud.service';
import { FraudAlert } from './entities/fraud-alert.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FraudAlert, Transaction])],
  controllers: [FraudController],
  providers: [FraudService, AccountActiveGuard, RolesGuard],
  exports: [FraudService],
})
export class FraudModule {}
