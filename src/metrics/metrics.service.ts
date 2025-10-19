import { Injectable } from '@nestjs/common';
import { CampaignsService } from '../campaigns/campaigns.service';
import { KpiService } from '../common/services/kpi.service';
import { MetricsSummaryDto } from '../common/dto/metrics.dto';

@Injectable()
export class MetricsService {
  constructor(
    private campaignsService: CampaignsService,
    private kpiService: KpiService,
  ) {}

  getSummary(): MetricsSummaryDto {
    const campaigns = this.campaignsService.getAllCampaigns();

    // Calculate totals across all campaigns
    const totals = campaigns.reduce(
      (acc, campaign) => {
        const campaignTotals = this.kpiService.getTotalsFromStats(campaign.stats);
        return {
          impressions: acc.impressions + campaignTotals.impressions,
          clicks: acc.clicks + campaignTotals.clicks,
          conversions: acc.conversions + campaignTotals.conversions,
          spend: acc.spend + campaignTotals.spend,
        };
      },
      { impressions: 0, clicks: 0, conversions: 0, spend: 0 },
    );

    // Calculate average KPIs
    const campaignsWithKPIs = campaigns.map((campaign) => ({
      ...campaign,
      kpis: this.kpiService.calculateKPIs(campaign.stats),
    }));

    const avgCTR =
      campaignsWithKPIs.reduce((sum, c) => sum + c.kpis.ctr, 0) / campaignsWithKPIs.length;
    const avgCVR =
      campaignsWithKPIs.reduce((sum, c) => sum + c.kpis.cvr, 0) / campaignsWithKPIs.length;
    const avgCPC =
      campaignsWithKPIs.reduce((sum, c) => sum + c.kpis.cpc, 0) / campaignsWithKPIs.length;
    const avgCPA =
      campaignsWithKPIs.reduce((sum, c) => sum + c.kpis.cpa, 0) / campaignsWithKPIs.length;

    // Find best and worst performers
    const sortedByCTR = [...campaignsWithKPIs].sort((a, b) => b.kpis.ctr - a.kpis.ctr);
    const sortedByCVR = [...campaignsWithKPIs].sort((a, b) => b.kpis.cvr - a.kpis.cvr);

    return {
      totalImpressions: totals.impressions,
      totalClicks: totals.clicks,
      totalConversions: totals.conversions,
      totalSpend: Math.round(totals.spend * 100) / 100,
      averageCTR: Math.round(avgCTR * 10000) / 10000,
      averageCVR: Math.round(avgCVR * 10000) / 10000,
      averageCPC: Math.round(avgCPC * 10000) / 10000,
      averageCPA: Math.round(avgCPA * 10000) / 10000,
      bestCTR: {
        id: sortedByCTR[0].id,
        name: sortedByCTR[0].name,
        ctr: sortedByCTR[0].kpis.ctr,
      },
      bestCVR: {
        id: sortedByCVR[0].id,
        name: sortedByCVR[0].name,
        cvr: sortedByCVR[0].kpis.cvr,
      },
      worstCTR: {
        id: sortedByCTR[sortedByCTR.length - 1].id,
        name: sortedByCTR[sortedByCTR.length - 1].name,
        ctr: sortedByCTR[sortedByCTR.length - 1].kpis.ctr,
      },
      worstCVR: {
        id: sortedByCVR[sortedByCVR.length - 1].id,
        name: sortedByCVR[sortedByCVR.length - 1].name,
        cvr: sortedByCVR[sortedByCVR.length - 1].kpis.cvr,
      },
    };
  }
}
