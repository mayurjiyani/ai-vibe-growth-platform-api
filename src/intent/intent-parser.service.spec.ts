import { Test, TestingModule } from '@nestjs/testing';
import { IntentParserService } from './intent-parser.service';
import { BadRequestException } from '@nestjs/common';
import { CampaignStatus } from '../common/types/campaign.types';

describe('IntentParserService', () => {
  let service: IntentParserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [IntentParserService],
    }).compile();

    service = module.get<IntentParserService>(IntentParserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('parse', () => {
    it('should parse "show top campaigns by ctr"', () => {
      const intent = service.parse('show top campaigns by ctr');
      expect(intent.sortBy).toBe('ctr');
      expect(intent.sortOrder).toBe('desc');
      expect(intent.limit).toBe(5);
    });

    it('should parse "list paused campaigns"', () => {
      const intent = service.parse('list paused campaigns');
      expect(intent.status).toBe(CampaignStatus.PAUSED);
    });

    it('should parse "best performing campaign"', () => {
      const intent = service.parse('best performing campaign');
      expect(intent.sortBy).toBe('conversions');
      expect(intent.sortOrder).toBe('desc');
    });

    it('should parse "last 7 days"', () => {
      const intent = service.parse('campaigns from last 7 days');
      expect(intent.dateFrom).toBeDefined();
      expect(intent.dateTo).toBeDefined();
    });

    it('should parse "last 30 days"', () => {
      const intent = service.parse('show top campaigns by ctr last 30 days');
      expect(intent.sortBy).toBe('ctr');
      expect(intent.sortOrder).toBe('desc');
      expect(intent.dateFrom).toBeDefined();
      expect(intent.dateTo).toBeDefined();
    });

    it('should parse "this week"', () => {
      const intent = service.parse('campaigns this week');
      expect(intent.dateFrom).toBeDefined();
      expect(intent.dateTo).toBeDefined();
    });

    it('should parse "yesterday"', () => {
      const intent = service.parse('campaigns yesterday');
      expect(intent.dateFrom).toBeDefined();
      expect(intent.dateTo).toBeDefined();
      expect(intent.dateFrom).toBe(intent.dateTo);
    });

    it('should parse "top 10 campaigns"', () => {
      const intent = service.parse('top 10 campaigns by cvr');
      expect(intent.limit).toBe(10);
      expect(intent.sortBy).toBe('cvr');
    });

    it('should parse "worst cvr"', () => {
      const intent = service.parse('worst cvr campaigns');
      expect(intent.sortBy).toBe('cvr');
      expect(intent.sortOrder).toBe('asc');
    });

    it('should parse "active campaigns"', () => {
      const intent = service.parse('show active campaigns');
      expect(intent.status).toBe(CampaignStatus.ACTIVE);
    });

    it('should parse metrics: ctr, cvr, cpc, cpa', () => {
      expect(service.parse('top ctr').sortBy).toBe('ctr');
      expect(service.parse('best cvr').sortBy).toBe('cvr');
      expect(service.parse('lowest cpc').sortBy).toBe('cpc');
      expect(service.parse('highest cpa').sortBy).toBe('cpa');
    });

    it('should parse "conversions" as sort metric', () => {
      const intent = service.parse('top conversions');
      expect(intent.sortBy).toBe('conversions');
      expect(intent.sortOrder).toBe('desc');
    });

    it('should parse "clicks" as sort metric', () => {
      const intent = service.parse('campaigns with most clicks');
      expect(intent.sortBy).toBe('clicks');
    });

    it('should parse "impressions" as sort metric', () => {
      const intent = service.parse('top impressions');
      expect(intent.sortBy).toBe('impressions');
    });

    it('should parse "spend" as sort metric', () => {
      const intent = service.parse('highest spend campaigns');
      expect(intent.sortBy).toBe('spend');
    });

    it('should throw BadRequestException for unclear prompts', () => {
      expect(() => service.parse('hello world')).toThrow(BadRequestException);
      expect(() => service.parse('random text')).toThrow(BadRequestException);
    });

    it('should handle complex queries', () => {
      const intent = service.parse('show top 5 active campaigns by ctr from last 7 days');
      expect(intent.sortBy).toBe('ctr');
      expect(intent.sortOrder).toBe('desc');
      expect(intent.limit).toBe(5);
      expect(intent.status).toBe(CampaignStatus.ACTIVE);
      expect(intent.dateFrom).toBeDefined();
      expect(intent.dateTo).toBeDefined();
    });

    it('should be case insensitive', () => {
      const intent1 = service.parse('SHOW TOP CAMPAIGNS BY CTR');
      const intent2 = service.parse('show top campaigns by ctr');
      expect(intent1).toEqual(intent2);
    });

    it('should handle extra whitespace', () => {
      const intent = service.parse('  show  top  campaigns  by  ctr  ');
      expect(intent.sortBy).toBe('ctr');
      expect(intent.sortOrder).toBe('desc');
    });
  });
});
