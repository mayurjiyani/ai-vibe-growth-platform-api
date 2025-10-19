import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { CampaignsController, EventsController } from './campaigns.controller';
import { CampaignsService } from './campaigns.service';
import { KpiService } from '../common/services/kpi.service';
import { ApiKeyGuard } from '../common/guards/api-key.guard';

@Module({
  controllers: [CampaignsController, EventsController],
  providers: [
    CampaignsService,
    KpiService,
    {
      provide: APP_GUARD,
      useClass: ApiKeyGuard,
    },
  ],
  exports: [CampaignsService, KpiService],
})
export class CampaignsModule {}
