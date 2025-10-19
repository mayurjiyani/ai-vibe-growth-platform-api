import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { IntentController } from './intent.controller';
import { IntentService } from './intent.service';
import { IntentParserService } from './intent-parser.service';
import { CampaignsModule } from '../campaigns/campaigns.module';
import { ApiKeyGuard } from '../common/guards/api-key.guard';

@Module({
  imports: [CampaignsModule],
  controllers: [IntentController],
  providers: [
    IntentService,
    IntentParserService,
    {
      provide: APP_GUARD,
      useClass: ApiKeyGuard,
    },
  ],
  exports: [IntentParserService],
})
export class IntentModule {}
