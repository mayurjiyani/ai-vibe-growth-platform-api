import { Controller, Get, Sse } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiExcludeEndpoint } from '@nestjs/swagger';
import { Observable, interval } from 'rxjs';
import { map } from 'rxjs/operators';
import { HealthTrackerService } from './health-tracker.service';
import { HealthResponseDto, HealthStreamEventDto } from '../common/dto/health.dto';
import { Public } from '../common/guards/api-key.guard';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private healthTracker: HealthTrackerService) {}

  @Get()
  @Public()
  @ApiOperation({
    summary: 'Health check',
    description: 'Get service health status with uptime, p95 latency, and error rate',
  })
  @ApiResponse({
    status: 200,
    description: 'Health status retrieved successfully',
    type: HealthResponseDto,
  })
  getHealth(): HealthResponseDto {
    return {
      status: 'ok',
      ...this.healthTracker.getHealthSnapshot(),
    };
  }

  @Sse('stream')
  @Public()
  @ApiOperation({
    summary: 'Health stream (SSE)',
    description: 'Server-Sent Events stream that emits health snapshots every 10 seconds',
  })
  @ApiResponse({
    status: 200,
    description: 'Health event stream',
    type: HealthStreamEventDto,
  })
  streamHealth(): Observable<MessageEvent> {
    return interval(10000).pipe(
      map(() => {
        const snapshot = this.healthTracker.getHealthSnapshot();
        return {
          data: snapshot,
        } as MessageEvent;
      }),
    );
  }
}
