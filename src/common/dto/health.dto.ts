import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({ example: 'ok', description: 'Service status' })
  status: string;

  @ApiProperty({ example: 3600, description: 'Uptime in seconds' })
  uptime: number;

  @ApiProperty({ example: 45, description: 'P95 latency in milliseconds' })
  p95Latency: number;

  @ApiProperty({ example: 0.001, description: 'Error rate (5xx errors / total requests)' })
  errorRate: number;

  @ApiProperty({ example: 1000, description: 'Total requests tracked' })
  totalRequests: number;

  @ApiProperty({ example: '2025-10-19T10:30:00.000Z', description: 'Timestamp of health check' })
  timestamp: string;
}

export class HealthStreamEventDto {
  @ApiProperty({ example: 3600, description: 'Uptime in seconds' })
  uptime: number;

  @ApiProperty({ example: 45, description: 'P95 latency in milliseconds' })
  p95Latency: number;

  @ApiProperty({ example: 0.001, description: 'Error rate' })
  errorRate: number;

  @ApiProperty({ example: 1000, description: 'Total requests tracked' })
  totalRequests: number;

  @ApiProperty({ example: '2025-10-19T10:30:00.000Z', description: 'Event timestamp' })
  timestamp: string;
}
