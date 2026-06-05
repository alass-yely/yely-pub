import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Transaction } from '../transactions/entities/transaction.entity';
import { CashiersController } from './cashiers.controller';
import { CashiersService } from './cashiers.service';

@Module({
  imports: [TypeOrmModule.forFeature([Transaction])],
  controllers: [CashiersController],
  providers: [CashiersService, AccountActiveGuard, RolesGuard],
  exports: [CashiersService],
})
export class CashiersModule {}
