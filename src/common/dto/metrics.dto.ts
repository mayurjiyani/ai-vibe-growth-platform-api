import { ApiProperty } from '@nestjs/swagger';

export class MetricsSummaryDto {
  @ApiProperty({ example: 5000000, description: 'Total impressions across all campaigns' })
  totalImpressions: number;

  @ApiProperty({ example: 100000, description: 'Total clicks across all campaigns' })
  totalClicks: number;

  @ApiProperty({ example: 7500, description: 'Total conversions across all campaigns' })
  totalConversions: number;

  @ApiProperty({ example: 25000.5, description: 'Total spend across all campaigns' })
  totalSpend: number;

  @ApiProperty({ example: 0.02, description: 'Average CTR' })
  averageCTR: number;

  @ApiProperty({ example: 0.075, description: 'Average CVR' })
  averageCVR: number;

  @ApiProperty({ example: 0.25, description: 'Average CPC' })
  averageCPC: number;

  @ApiProperty({ example: 3.33, description: 'Average CPA' })
  averageCPA: number;

  @ApiProperty({
    example: { id: 'cmp_001', name: 'App Install – India', ctr: 0.025 },
    description: 'Campaign with best CTR',
  })
  bestCTR: { id: string; name: string; ctr: number };

  @ApiProperty({
    example: { id: 'cmp_001', name: 'App Install – India', cvr: 0.09 },
    description: 'Campaign with best CVR',
  })
  bestCVR: { id: string; name: string; cvr: number };

  @ApiProperty({
    example: { id: 'cmp_003', name: 'Lead Generation – UK', ctr: 0.015 },
    description: 'Campaign with worst CTR',
  })
  worstCTR: { id: string; name: string; ctr: number };

  @ApiProperty({
    example: { id: 'cmp_003', name: 'Lead Generation – UK', cvr: 0.05 },
    description: 'Campaign with worst CVR',
  })
  worstCVR: { id: string; name: string; cvr: number };
}
