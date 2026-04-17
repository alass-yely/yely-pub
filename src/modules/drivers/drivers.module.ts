import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CashbackModule } from '../cashback/cashback.module';
import { NetworkModule } from '../network/network.module';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { DriversController } from './drivers.controller';
import { DriversService } from './drivers.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Transaction]),
    CashbackModule,
    NetworkModule,
  ],
  controllers: [DriversController],
  providers: [DriversService, AccountActiveGuard, RolesGuard],
})
export class DriversModule {}
