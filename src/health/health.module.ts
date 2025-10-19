import { Module, Global } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { HealthController } from './health.controller';
import { HealthTrackerService } from './health-tracker.service';
import { HealthTrackingInterceptor } from '../common/interceptors/health-tracking.interceptor';

@Global()
@Module({
  controllers: [HealthController],
  providers: [
    HealthTrackerService,
    {
      provide: APP_INTERCEPTOR,
      useClass: HealthTrackingInterceptor,
    },
  ],
  exports: [HealthTrackerService],
})
export class HealthModule {}
