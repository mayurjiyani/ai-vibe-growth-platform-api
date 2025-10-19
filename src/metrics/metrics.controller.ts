import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiSecurity } from '@nestjs/swagger';
import { MetricsService } from './metrics.service';
import { MetricsSummaryDto } from '../common/dto/metrics.dto';

@ApiTags('metrics')
@ApiSecurity('api-key')
@Controller('metrics')
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Get('summary')
  @ApiOperation({
    summary: 'Get metrics summary',
    description: 'Get aggregated metrics including totals, averages, and best/worst performers',
  })
  @ApiResponse({
    status: 200,
    description: 'Metrics summary retrieved successfully',
    type: MetricsSummaryDto,
  })
  @ApiResponse({ status: 401, description: 'Invalid or missing API key' })
  getSummary(): MetricsSummaryDto {
    return this.metricsService.getSummary();
  }
}
