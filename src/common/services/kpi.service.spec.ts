import { Test, TestingModule } from '@nestjs/testing';
import { KpiService } from './kpi.service';
import { DailyStats } from '../types/campaign.types';

describe('KpiService', () => {
  let service: KpiService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [KpiService],
    }).compile();

    service = module.get<KpiService>(KpiService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('calculateKPIs', () => {
    it('should calculate CTR correctly', () => {
      const stats: DailyStats[] = [
        { date: '2025-10-01', impressions: 1000, clicks: 20, conversions: 5, spend: 10 },
      ];

      const kpis = service.calculateKPIs(stats);
      expect(kpis.ctr).toBe(0.02); // 20/1000 = 0.02
    });

    it('should calculate CVR correctly', () => {
      const stats: DailyStats[] = [
        { date: '2025-10-01', impressions: 1000, clicks: 100, conversions: 10, spend: 50 },
      ];

      const kpis = service.calculateKPIs(stats);
      expect(kpis.cvr).toBe(0.1); // 10/100 = 0.1
    });

    it('should calculate CPC correctly', () => {
      const stats: DailyStats[] = [
        { date: '2025-10-01', impressions: 1000, clicks: 50, conversions: 5, spend: 100 },
      ];

      const kpis = service.calculateKPIs(stats);
      expect(kpis.cpc).toBe(2); // 100/50 = 2
    });

    it('should calculate CPA correctly', () => {
      const stats: DailyStats[] = [
        { date: '2025-10-01', impressions: 1000, clicks: 100, conversions: 20, spend: 200 },
      ];

      const kpis = service.calculateKPIs(stats);
      expect(kpis.cpa).toBe(10); // 200/20 = 10
    });

    it('should aggregate multiple days correctly', () => {
      const stats: DailyStats[] = [
        { date: '2025-10-01', impressions: 1000, clicks: 20, conversions: 2, spend: 10 },
        { date: '2025-10-02', impressions: 2000, clicks: 30, conversions: 3, spend: 15 },
        { date: '2025-10-03', impressions: 1500, clicks: 25, conversions: 5, spend: 20 },
      ];

      const kpis = service.calculateKPIs(stats);

      // Total: impressions=4500, clicks=75, conversions=10, spend=45
      expect(kpis.ctr).toBeCloseTo(0.0167, 4); // 75/4500
      expect(kpis.cvr).toBeCloseTo(0.1333, 4); // 10/75
      expect(kpis.cpc).toBe(0.6); // 45/75
      expect(kpis.cpa).toBe(4.5); // 45/10
    });

    it('should return zero KPIs for empty stats', () => {
      const kpis = service.calculateKPIs([]);
      expect(kpis.ctr).toBe(0);
      expect(kpis.cvr).toBe(0);
      expect(kpis.cpc).toBe(0);
      expect(kpis.cpa).toBe(0);
    });

    it('should handle division by zero safely', () => {
      const stats: DailyStats[] = [
        { date: '2025-10-01', impressions: 0, clicks: 0, conversions: 0, spend: 100 },
      ];

      const kpis = service.calculateKPIs(stats);
      expect(kpis.ctr).toBe(0);
      expect(kpis.cvr).toBe(0);
      expect(kpis.cpc).toBe(0);
      expect(kpis.cpa).toBe(0);
    });

    it('should round to 4 decimal places', () => {
      const stats: DailyStats[] = [
        { date: '2025-10-01', impressions: 12345, clicks: 123, conversions: 7, spend: 55.55 },
      ];

      const kpis = service.calculateKPIs(stats);
      expect(kpis.ctr.toString().split('.')[1]?.length || 0).toBeLessThanOrEqual(4);
      expect(kpis.cvr.toString().split('.')[1]?.length || 0).toBeLessThanOrEqual(4);
      expect(kpis.cpc.toString().split('.')[1]?.length || 0).toBeLessThanOrEqual(4);
      expect(kpis.cpa.toString().split('.')[1]?.length || 0).toBeLessThanOrEqual(4);
    });
  });

  describe('getTotalsFromStats', () => {
    it('should sum all metrics correctly', () => {
      const stats: DailyStats[] = [
        { date: '2025-10-01', impressions: 1000, clicks: 20, conversions: 2, spend: 10.5 },
        { date: '2025-10-02', impressions: 2000, clicks: 40, conversions: 4, spend: 20.75 },
      ];

      const totals = service.getTotalsFromStats(stats);
      expect(totals.impressions).toBe(3000);
      expect(totals.clicks).toBe(60);
      expect(totals.conversions).toBe(6);
      expect(totals.spend).toBe(31.25);
    });
  });
});
