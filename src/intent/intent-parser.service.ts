import { Injectable, BadRequestException } from '@nestjs/common';
import { CampaignStatus } from '../common/types/campaign.types';
import { subDays, startOfWeek, endOfWeek, format } from 'date-fns';

export interface ParsedIntent {
  sortBy?: 'ctr' | 'cvr' | 'cpc' | 'cpa' | 'conversions' | 'clicks' | 'impressions' | 'spend';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  status?: CampaignStatus;
  dateFrom?: string;
  dateTo?: string;
}

@Injectable()
export class IntentParserService {
  parse(prompt: string): ParsedIntent {
    const lowercasePrompt = prompt.toLowerCase().trim();
    const intent: ParsedIntent = {};

    // Parse sorting
    if (
      /\b(top|best|highest|max)\b/.test(lowercasePrompt) ||
      /\bsort\s+(by\s+)?.*\bdesc(ending)?\b/i.test(lowercasePrompt)
    ) {
      intent.sortOrder = 'desc';
    } else if (
      /\b(worst|lowest|min|bottom)\b/.test(lowercasePrompt) ||
      /\bsort\s+(by\s+)?.*\basc(ending)?\b/i.test(lowercasePrompt)
    ) {
      intent.sortOrder = 'asc';
    }

    // Parse metric to sort by
    if (/\bctr\b/.test(lowercasePrompt)) {
      intent.sortBy = 'ctr';
    } else if (/\bcvr\b|conversion rate/.test(lowercasePrompt)) {
      intent.sortBy = 'cvr';
    } else if (/\bcpc\b|cost per click/.test(lowercasePrompt)) {
      intent.sortBy = 'cpc';
    } else if (/\bcpa\b|cost per (acquisition|action)/.test(lowercasePrompt)) {
      intent.sortBy = 'cpa';
    } else if (/\bconversion(s)?\b/.test(lowercasePrompt)) {
      intent.sortBy = 'conversions';
    } else if (/\bclick(s)?\b/.test(lowercasePrompt)) {
      intent.sortBy = 'clicks';
    } else if (/\bimpression(s)?\b/.test(lowercasePrompt)) {
      intent.sortBy = 'impressions';
    } else if (/\bspend|cost\b/.test(lowercasePrompt)) {
      intent.sortBy = 'spend';
    }

    // If "best performing" without specific metric, use conversions
    if (
      /\b(best|top)\s+performing\b/.test(lowercasePrompt) &&
      !intent.sortBy
    ) {
      intent.sortBy = 'conversions';
      intent.sortOrder = 'desc';
    }

    // Parse status filter
    if (/\bactive\b/.test(lowercasePrompt)) {
      intent.status = CampaignStatus.ACTIVE;
    } else if (/\bpaused\b/.test(lowercasePrompt)) {
      intent.status = CampaignStatus.PAUSED;
    }

    // Parse date ranges
    const today = new Date();

    if (/\byesterday\b/.test(lowercasePrompt)) {
      const yesterday = subDays(today, 1);
      intent.dateFrom = format(yesterday, 'yyyy-MM-dd');
      intent.dateTo = format(yesterday, 'yyyy-MM-dd');
    } else if (/\btoday\b/.test(lowercasePrompt)) {
      intent.dateFrom = format(today, 'yyyy-MM-dd');
      intent.dateTo = format(today, 'yyyy-MM-dd');
    } else if (/\bthis\s+week\b/.test(lowercasePrompt)) {
      intent.dateFrom = format(startOfWeek(today, { weekStartsOn: 1 }), 'yyyy-MM-dd');
      intent.dateTo = format(endOfWeek(today, { weekStartsOn: 1 }), 'yyyy-MM-dd');
    } else if (/\blast\s+(\d+)\s+days?\b/.test(lowercasePrompt)) {
      const match = lowercasePrompt.match(/\blast\s+(\d+)\s+days?\b/);
      const days = parseInt(match![1], 10);
      intent.dateFrom = format(subDays(today, days), 'yyyy-MM-dd');
      intent.dateTo = format(today, 'yyyy-MM-dd');
    } else if (/\blast\s+7\s+days?\b|\bpast\s+week\b/.test(lowercasePrompt)) {
      intent.dateFrom = format(subDays(today, 7), 'yyyy-MM-dd');
      intent.dateTo = format(today, 'yyyy-MM-dd');
    } else if (/\blast\s+30\s+days?\b|\bpast\s+month\b/.test(lowercasePrompt)) {
      intent.dateFrom = format(subDays(today, 30), 'yyyy-MM-dd');
      intent.dateTo = format(today, 'yyyy-MM-dd');
    }

    // Parse limit
    const topMatch = lowercasePrompt.match(/\btop\s+(\d+)\b/);
    if (topMatch) {
      intent.limit = parseInt(topMatch[1], 10);
    } else if (/\b(top|best|worst)\b/.test(lowercasePrompt) && !intent.limit) {
      intent.limit = 5; // Default to 5 for top/best/worst queries
    }

    // Parse explicit "list" command
    if (/\blist\s+(all\s+)?campaigns\b/.test(lowercasePrompt) && !intent.limit) {
      intent.limit = 10;
    }

    // Validate intent
    if (
      !intent.sortBy &&
      !intent.status &&
      !intent.dateFrom &&
      !intent.dateTo
    ) {
      throw new BadRequestException({
        error: 'Unable to parse prompt',
        details: [
          'Could not understand the query intent',
        ],
        hints: [
          'Try: "show top campaigns by ctr"',
          'Try: "list paused campaigns"',
          'Try: "best performing campaign"',
          'Try: "campaigns from last 7 days"',
          'Try: "show worst cvr campaigns this week"',
        ],
      });
    }

    return intent;
  }
}
