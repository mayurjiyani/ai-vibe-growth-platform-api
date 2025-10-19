import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsString,
  IsDateString,
  IsOptional,
  IsInt,
  Min,
  IsNumber,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CampaignStatus, Channel } from '../types/campaign.types';

export class DailyStatsDto {
  @ApiProperty({ example: '2025-10-01' })
  @IsDateString()
  date: string;

  @ApiProperty({ example: 120000 })
  @IsInt()
  @Min(0)
  impressions: number;

  @ApiProperty({ example: 2400 })
  @IsInt()
  @Min(0)
  clicks: number;

  @ApiProperty({ example: 180 })
  @IsInt()
  @Min(0)
  conversions: number;

  @ApiProperty({ example: 450.25 })
  @IsNumber()
  @Min(0)
  spend: number;
}

export class CreateEventDto {
  @ApiProperty({ example: 'cmp_123' })
  @IsString()
  campaignId: string;

  @ApiProperty({ type: DailyStatsDto })
  @ValidateNested()
  @Type(() => DailyStatsDto)
  stats: DailyStatsDto;
}

export class GetCampaignsQueryDto {
  @ApiPropertyOptional({ enum: CampaignStatus })
  @IsOptional()
  @IsEnum(CampaignStatus)
  status?: CampaignStatus;

  @ApiPropertyOptional({ example: '2025-10-01' })
  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @ApiPropertyOptional({ example: '2025-10-31' })
  @IsOptional()
  @IsDateString()
  dateTo?: string;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 10, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;
}

export class KPIsDto {
  @ApiProperty({ example: 0.02, description: 'Click-through rate (clicks / impressions)' })
  ctr: number;

  @ApiProperty({ example: 0.075, description: 'Conversion rate (conversions / clicks)' })
  cvr: number;

  @ApiProperty({ example: 0.1875, description: 'Cost per click (spend / clicks)' })
  cpc: number;

  @ApiProperty({ example: 2.5, description: 'Cost per acquisition (spend / conversions)' })
  cpa: number;
}

export class CampaignResponseDto {
  @ApiProperty({ example: 'cmp_123' })
  id: string;

  @ApiProperty({ example: 'App Install – India' })
  name: string;

  @ApiProperty({ enum: CampaignStatus })
  status: CampaignStatus;

  @ApiProperty({ enum: Channel })
  channel: Channel;

  @ApiProperty({ example: '2025-09-15T00:00:00Z' })
  createdAt: string;

  @ApiProperty({ type: [DailyStatsDto] })
  stats: DailyStatsDto[];

  @ApiProperty({ type: KPIsDto })
  kpis: KPIsDto;
}

export class PaginatedCampaignsResponseDto {
  @ApiProperty({ type: [CampaignResponseDto] })
  campaigns: CampaignResponseDto[];

  @ApiProperty({ example: 100 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 10 })
  totalPages: number;
}
