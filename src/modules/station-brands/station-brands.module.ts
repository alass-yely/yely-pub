import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { StationBrand } from './entities/station-brand.entity';
import { StationBrandsController } from './station-brands.controller';
import { StationBrandsService } from './station-brands.service';

@Module({
  imports: [TypeOrmModule.forFeature([StationBrand])],
  controllers: [StationBrandsController],
  providers: [StationBrandsService, AccountActiveGuard, RolesGuard],
  exports: [StationBrandsService],
})
export class StationBrandsModule {}
