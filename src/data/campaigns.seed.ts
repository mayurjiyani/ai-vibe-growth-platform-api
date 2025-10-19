import { Campaign, CampaignStatus, Channel } from '../common/types/campaign.types';
import { subDays, format } from 'date-fns';

function generateDailyStats(daysBack: number, multiplier: number = 1) {
  const stats = [];
  for (let i = daysBack; i >= 0; i--) {
    const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
    const baseImpressions = Math.floor((80000 + Math.random() * 40000) * multiplier);
    const baseClicks = Math.floor(baseImpressions * (0.015 + Math.random() * 0.015));
    const baseConversions = Math.floor(baseClicks * (0.05 + Math.random() * 0.08));
    const baseSpend = baseClicks * (0.15 + Math.random() * 0.25);

    stats.push({
      date,
      impressions: baseImpressions,
      clicks: baseClicks,
      conversions: baseConversions,
      spend: Math.round(baseSpend * 100) / 100,
    });
  }
  return stats;
}

export const seedCampaigns: Campaign[] = [
  {
    id: 'cmp_001',
    name: 'App Install – India',
    status: CampaignStatus.ACTIVE,
    channel: Channel.META,
    createdAt: '2025-09-15T00:00:00Z',
    stats: generateDailyStats(45, 1.2),
  },
  {
    id: 'cmp_002',
    name: 'Brand Awareness – USA',
    status: CampaignStatus.ACTIVE,
    channel: Channel.GOOGLE,
    createdAt: '2025-09-10T00:00:00Z',
    stats: generateDailyStats(50, 1.5),
  },
  {
    id: 'cmp_003',
    name: 'Lead Generation – UK',
    status: CampaignStatus.PAUSED,
    channel: Channel.LINKEDIN,
    createdAt: '2025-08-25T00:00:00Z',
    stats: generateDailyStats(60, 0.8),
  },
  {
    id: 'cmp_004',
    name: 'Product Launch – Germany',
    status: CampaignStatus.ACTIVE,
    channel: Channel.META,
    createdAt: '2025-09-20T00:00:00Z',
    stats: generateDailyStats(40, 1.1),
  },
  {
    id: 'cmp_005',
    name: 'Holiday Sale – Canada',
    status: CampaignStatus.ACTIVE,
    channel: Channel.GOOGLE,
    createdAt: '2025-09-01T00:00:00Z',
    stats: generateDailyStats(55, 1.3),
  },
  {
    id: 'cmp_006',
    name: 'Engagement Campaign – Australia',
    status: CampaignStatus.PAUSED,
    channel: Channel.X,
    createdAt: '2025-08-15T00:00:00Z',
    stats: generateDailyStats(70, 0.9),
  },
  {
    id: 'cmp_007',
    name: 'Retargeting – France',
    status: CampaignStatus.ACTIVE,
    channel: Channel.META,
    createdAt: '2025-09-25T00:00:00Z',
    stats: generateDailyStats(35, 1.0),
  },
  {
    id: 'cmp_008',
    name: 'Video Ads – Brazil',
    status: CampaignStatus.ACTIVE,
    channel: Channel.GOOGLE,
    createdAt: '2025-09-18T00:00:00Z',
    stats: generateDailyStats(42, 1.4),
  },
  {
    id: 'cmp_009',
    name: 'B2B Lead Gen – Singapore',
    status: CampaignStatus.ACTIVE,
    channel: Channel.LINKEDIN,
    createdAt: '2025-09-12T00:00:00Z',
    stats: generateDailyStats(48, 0.7),
  },
  {
    id: 'cmp_010',
    name: 'Local Store – Japan',
    status: CampaignStatus.PAUSED,
    channel: Channel.GOOGLE,
    createdAt: '2025-08-20T00:00:00Z',
    stats: generateDailyStats(65, 1.1),
  },
  {
    id: 'cmp_011',
    name: 'App Re-engagement – Spain',
    status: CampaignStatus.ACTIVE,
    channel: Channel.META,
    createdAt: '2025-09-22T00:00:00Z',
    stats: generateDailyStats(38, 1.2),
  },
  {
    id: 'cmp_012',
    name: 'Newsletter Signup – Italy',
    status: CampaignStatus.ACTIVE,
    channel: Channel.X,
    createdAt: '2025-09-08T00:00:00Z',
    stats: generateDailyStats(52, 0.85),
  },
  {
    id: 'cmp_013',
    name: 'Product Demo – Netherlands',
    status: CampaignStatus.PAUSED,
    channel: Channel.LINKEDIN,
    createdAt: '2025-08-30T00:00:00Z',
    stats: generateDailyStats(58, 0.75),
  },
  {
    id: 'cmp_014',
    name: 'Flash Sale – Mexico',
    status: CampaignStatus.ACTIVE,
    channel: Channel.GOOGLE,
    createdAt: '2025-09-28T00:00:00Z',
    stats: generateDailyStats(32, 1.6),
  },
  {
    id: 'cmp_015',
    name: 'Brand Partnership – South Korea',
    status: CampaignStatus.ACTIVE,
    channel: Channel.META,
    createdAt: '2025-09-05T00:00:00Z',
    stats: generateDailyStats(54, 1.25),
  },
];
