import { Injectable } from '@nestjs/common';
import { KPIs, DailyStats } from '../types/campaign.types';

@Injectable()
export class KpiService {
  calculateKPIs(stats: DailyStats[]): KPIs {
    if (!stats || stats.length === 0) {
      return {
        ctr: 0,
        cvr: 0,
        cpc: 0,
        cpa: 0,
      };
    }

    const totals = stats.reduce(
      (acc, stat) => ({
        impressions: acc.impressions + stat.impressions,
        clicks: acc.clicks + stat.clicks,
        conversions: acc.conversions + stat.conversions,
        spend: acc.spend + stat.spend,
      }),
      { impressions: 0, clicks: 0, conversions: 0, spend: 0 },
    );

    return {
      ctr: this.safeDiv(totals.clicks, totals.impressions),
      cvr: this.safeDiv(totals.conversions, totals.clicks),
      cpc: this.safeDiv(totals.spend, totals.clicks),
      cpa: this.safeDiv(totals.spend, totals.conversions),
    };
  }

  private safeDiv(numerator: number, denominator: number): number {
    if (denominator === 0) return 0;
    return Math.round((numerator / denominator) * 10000) / 10000; // 4 decimal places
  }

  getTotalsFromStats(stats: DailyStats[]) {
    return stats.reduce(
      (acc, stat) => ({
        impressions: acc.impressions + stat.impressions,
        clicks: acc.clicks + stat.clicks,
        conversions: acc.conversions + stat.conversions,
        spend: acc.spend + stat.spend,
      }),
      { impressions: 0, clicks: 0, conversions: 0, spend: 0 },
    );
  }
}
