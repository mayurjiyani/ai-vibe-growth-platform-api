export enum CampaignStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
}

export enum Channel {
  META = 'meta',
  GOOGLE = 'google',
  X = 'x',
  LINKEDIN = 'linkedin',
}

export interface DailyStats {
  date: string;
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
}

export interface Campaign {
  id: string;
  name: string;
  status: CampaignStatus;
  channel: Channel;
  createdAt: string;
  stats: DailyStats[];
}

export interface KPIs {
  ctr: number; // Click-through rate: clicks / impressions
  cvr: number; // Conversion rate: conversions / clicks
  cpc: number; // Cost per click: spend / clicks
  cpa: number; // Cost per acquisition: spend / conversions
}

export interface CampaignWithKPIs extends Campaign {
  kpis: KPIs;
}
