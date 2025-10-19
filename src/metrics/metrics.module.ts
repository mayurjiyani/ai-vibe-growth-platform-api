import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { MetricsController } from './metrics.controller';
import { MetricsService } from './metrics.service';
import { CampaignsModule } from '../campaigns/campaigns.module';
import { ApiKeyGuard } from '../common/guards/api-key.guard';

@Module({
  imports: [CampaignsModule],
  controllers: [MetricsController],
  providers: [
    MetricsService,
    {
      provide: APP_GUARD,
      useClass: ApiKeyGuard,
    },
  ],
})
export class MetricsModule {}
