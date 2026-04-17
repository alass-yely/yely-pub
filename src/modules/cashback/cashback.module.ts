import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { StationBrand } from '../station-brands/entities/station-brand.entity';
import { Station } from '../stations/entities/station.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { CashbackController } from './cashback.controller';
import { CashbackService } from './cashback.service';
import { CashbackEntry } from './entities/cashback-entry.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CashbackEntry,
      Transaction,
      StationBrand,
      Station,
      User,
    ]),
  ],
  controllers: [CashbackController],
  providers: [CashbackService, AccountActiveGuard, RolesGuard],
  exports: [CashbackService],
})
export class CashbackModule {}
