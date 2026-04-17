import { Module } from '@nestjs/common';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { UploadsController } from './uploads.controller';
import { UploadsService } from './uploads.service';

@Module({
  controllers: [UploadsController],
  providers: [UploadsService, AccountActiveGuard],
  exports: [UploadsService],
})
export class UploadsModule {}
