import { Injectable, NotFoundException } from '@nestjs/common';
import { seedCampaigns } from '../data/campaigns.seed';
import {
  Campaign,
  CampaignWithKPIs,
  CampaignStatus,
  DailyStats,
} from '../common/types/campaign.types';
import { KpiService } from '../common/services/kpi.service';
import { isAfter, isBefore, parseISO } from 'date-fns';

@Injectable()
export class CampaignsService {
  private campaigns: Campaign[] = [...seedCampaigns];

  constructor(private kpiService: KpiService) {}

  findAll(filters: {
    status?: CampaignStatus;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
  }): { campaigns: CampaignWithKPIs[]; total: number } {
    let filtered = [...this.campaigns];

    // Apply status filter
    if (filters.status) {
      filtered = filtered.filter((c) => c.status === filters.status);
    }

    // Apply date range filter
    if (filters.dateFrom || filters.dateTo) {
      filtered = filtered.map((campaign) => ({
        ...campaign,
        stats: this.filterStatsByDateRange(campaign.stats, filters.dateFrom, filters.dateTo),
      }));
    }

    // Calculate KPIs for each campaign
    const campaignsWithKPIs = filtered.map((campaign) => ({
      ...campaign,
      kpis: this.kpiService.calculateKPIs(campaign.stats),
    }));

    const total = campaignsWithKPIs.length;

    // Apply pagination
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    const paginated = campaignsWithKPIs.slice(startIndex, endIndex);

    return { campaigns: paginated, total };
  }

  findOne(id: string): CampaignWithKPIs {
    const campaign = this.campaigns.find((c) => c.id === id);
    if (!campaign) {
      throw new NotFoundException({
        error: 'Campaign not found',
        details: [`Campaign with id ${id} does not exist`],
      });
    }

    return {
      ...campaign,
      kpis: this.kpiService.calculateKPIs(campaign.stats),
    };
  }

  addEvent(campaignId: string, stats: DailyStats): void {
    const campaign = this.campaigns.find((c) => c.id === campaignId);
    if (!campaign) {
      throw new NotFoundException({
        error: 'Campaign not found',
        details: [`Campaign with id ${campaignId} does not exist`],
      });
    }

    // Check if stats for this date already exist
    const existingStatIndex = campaign.stats.findIndex((s) => s.date === stats.date);
    if (existingStatIndex >= 0) {
      // Update existing stats
      campaign.stats[existingStatIndex] = stats;
    } else {
      // Add new stats
      campaign.stats.push(stats);
      // Sort by date
      campaign.stats.sort((a, b) => a.date.localeCompare(b.date));
    }
  }

  getAllCampaigns(): Campaign[] {
    return this.campaigns;
  }

  private filterStatsByDateRange(
    stats: DailyStats[],
    dateFrom?: string,
    dateTo?: string,
  ): DailyStats[] {
    return stats.filter((stat) => {
      const statDate = parseISO(stat.date);
      if (dateFrom && isBefore(statDate, parseISO(dateFrom))) {
        return false;
      }
      if (dateTo && isAfter(statDate, parseISO(dateTo))) {
        return false;
      }
      return true;
    });
  }
}
