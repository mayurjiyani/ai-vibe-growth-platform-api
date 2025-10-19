import { Injectable } from '@nestjs/common';
import { IntentParserService, ParsedIntent } from './intent-parser.service';
import { CampaignsService } from '../campaigns/campaigns.service';
import { KpiService } from '../common/services/kpi.service';
import { CampaignWithKPIs } from '../common/types/campaign.types';

@Injectable()
export class IntentService {
  constructor(
    private intentParser: IntentParserService,
    private campaignsService: CampaignsService,
    private kpiService: KpiService,
  ) {}

  query(prompt: string) {
    const intent = this.intentParser.parse(prompt);

    // Get campaigns with filters
    const { campaigns } = this.campaignsService.findAll({
      status: intent.status,
      dateFrom: intent.dateFrom,
      dateTo: intent.dateTo,
      page: 1,
      limit: 1000, // Get all to sort properly
    });

    // Sort campaigns
    let sorted = [...campaigns];
    if (intent.sortBy) {
      sorted = this.sortCampaigns(sorted, intent);
    }

    // Apply limit
    if (intent.limit) {
      sorted = sorted.slice(0, intent.limit);
    }

    return {
      prompt,
      intent,
      results: sorted,
      count: sorted.length,
    };
  }

  private sortCampaigns(campaigns: CampaignWithKPIs[], intent: ParsedIntent): CampaignWithKPIs[] {
    const { sortBy, sortOrder } = intent;
    const multiplier = sortOrder === 'asc' ? 1 : -1;

    return campaigns.sort((a, b) => {
      let aValue: number;
      let bValue: number;

      if (sortBy === 'ctr' || sortBy === 'cvr' || sortBy === 'cpc' || sortBy === 'cpa') {
        aValue = a.kpis[sortBy];
        bValue = b.kpis[sortBy];
      } else {
        // For conversions, clicks, impressions, spend - sum from stats
        const aTotals = this.kpiService.getTotalsFromStats(a.stats);
        const bTotals = this.kpiService.getTotalsFromStats(b.stats);
        aValue = aTotals[sortBy as keyof typeof aTotals] || 0;
        bValue = bTotals[sortBy as keyof typeof bTotals] || 0;
      }

      return (bValue - aValue) * multiplier;
    });
  }
}
