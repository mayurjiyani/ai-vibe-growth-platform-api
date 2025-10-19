import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Campaigns API (e2e)', () => {
  let app: INestApplication;
  const API_KEY = 'dev-api-key-12345';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/campaigns (GET)', () => {
    it('should return 401 without API key', () => {
      return request(app.getHttpServer()).get('/campaigns').expect(401);
    });

    it('should return campaigns with valid API key', () => {
      return request(app.getHttpServer())
        .get('/campaigns')
        .set('x-api-key', API_KEY)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('campaigns');
          expect(res.body).toHaveProperty('total');
          expect(res.body).toHaveProperty('page');
          expect(res.body).toHaveProperty('limit');
          expect(res.body).toHaveProperty('totalPages');
          expect(Array.isArray(res.body.campaigns)).toBe(true);
        });
    });

    it('should filter by status=active', () => {
      return request(app.getHttpServer())
        .get('/campaigns?status=active')
        .set('x-api-key', API_KEY)
        .expect(200)
        .expect((res) => {
          expect(res.body.campaigns.every((c) => c.status === 'active')).toBe(true);
        });
    });

    it('should filter by status=paused', () => {
      return request(app.getHttpServer())
        .get('/campaigns?status=paused')
        .set('x-api-key', API_KEY)
        .expect(200)
        .expect((res) => {
          expect(res.body.campaigns.every((c) => c.status === 'paused')).toBe(true);
        });
    });

    it('should paginate correctly', () => {
      return request(app.getHttpServer())
        .get('/campaigns?page=1&limit=5')
        .set('x-api-key', API_KEY)
        .expect(200)
        .expect((res) => {
          expect(res.body.campaigns.length).toBeLessThanOrEqual(5);
          expect(res.body.page).toBe(1);
          expect(res.body.limit).toBe(5);
        });
    });

    it('should include KPIs in campaign response', () => {
      return request(app.getHttpServer())
        .get('/campaigns')
        .set('x-api-key', API_KEY)
        .expect(200)
        .expect((res) => {
          const campaign = res.body.campaigns[0];
          expect(campaign).toHaveProperty('kpis');
          expect(campaign.kpis).toHaveProperty('ctr');
          expect(campaign.kpis).toHaveProperty('cvr');
          expect(campaign.kpis).toHaveProperty('cpc');
          expect(campaign.kpis).toHaveProperty('cpa');
        });
    });

    it('should filter by date range', () => {
      return request(app.getHttpServer())
        .get('/campaigns?dateFrom=2025-10-01&dateTo=2025-10-10')
        .set('x-api-key', API_KEY)
        .expect(200)
        .expect((res) => {
          expect(res.body.campaigns.length).toBeGreaterThan(0);
        });
    });
  });

  describe('/campaigns/:id (GET)', () => {
    it('should return campaign by ID', () => {
      return request(app.getHttpServer())
        .get('/campaigns/cmp_001')
        .set('x-api-key', API_KEY)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe('cmp_001');
          expect(res.body).toHaveProperty('name');
          expect(res.body).toHaveProperty('status');
          expect(res.body).toHaveProperty('channel');
          expect(res.body).toHaveProperty('stats');
          expect(res.body).toHaveProperty('kpis');
        });
    });

    it('should return 404 for non-existent campaign', () => {
      return request(app.getHttpServer())
        .get('/campaigns/cmp_999')
        .set('x-api-key', API_KEY)
        .expect(404);
    });
  });

  describe('/events (POST)', () => {
    it('should ingest event data', () => {
      return request(app.getHttpServer())
        .post('/events')
        .set('x-api-key', API_KEY)
        .send({
          campaignId: 'cmp_001',
          stats: {
            date: '2025-11-01',
            impressions: 150000,
            clicks: 3000,
            conversions: 225,
            spend: 600.5,
          },
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('message');
          expect(res.body.campaignId).toBe('cmp_001');
        });
    });

    it('should return 400 for invalid event data', () => {
      return request(app.getHttpServer())
        .post('/events')
        .set('x-api-key', API_KEY)
        .send({
          campaignId: 'cmp_001',
          stats: {
            date: 'invalid-date',
            impressions: -100,
          },
        })
        .expect(400);
    });

    it('should return 404 for non-existent campaign', () => {
      return request(app.getHttpServer())
        .post('/events')
        .set('x-api-key', API_KEY)
        .send({
          campaignId: 'cmp_999',
          stats: {
            date: '2025-11-01',
            impressions: 150000,
            clicks: 3000,
            conversions: 225,
            spend: 600.5,
          },
        })
        .expect(404);
    });
  });

  describe('/metrics/summary (GET)', () => {
    it('should return metrics summary', () => {
      return request(app.getHttpServer())
        .get('/metrics/summary')
        .set('x-api-key', API_KEY)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('totalImpressions');
          expect(res.body).toHaveProperty('totalClicks');
          expect(res.body).toHaveProperty('totalConversions');
          expect(res.body).toHaveProperty('totalSpend');
          expect(res.body).toHaveProperty('averageCTR');
          expect(res.body).toHaveProperty('averageCVR');
          expect(res.body).toHaveProperty('averageCPC');
          expect(res.body).toHaveProperty('averageCPA');
          expect(res.body).toHaveProperty('bestCTR');
          expect(res.body).toHaveProperty('bestCVR');
          expect(res.body).toHaveProperty('worstCTR');
          expect(res.body).toHaveProperty('worstCVR');
        });
    });
  });

  describe('/health (GET)', () => {
    it('should return health status without API key', () => {
      return request(app.getHttpServer())
        .get('/health')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('status');
          expect(res.body).toHaveProperty('uptime');
          expect(res.body).toHaveProperty('p95Latency');
          expect(res.body).toHaveProperty('errorRate');
        });
    });
  });

  describe('/intent/query (POST)', () => {
    it('should parse and execute query', () => {
      return request(app.getHttpServer())
        .post('/intent/query')
        .set('x-api-key', API_KEY)
        .send({
          prompt: 'show top campaigns by ctr',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('prompt');
          expect(res.body).toHaveProperty('intent');
          expect(res.body).toHaveProperty('results');
          expect(res.body).toHaveProperty('count');
          expect(Array.isArray(res.body.results)).toBe(true);
        });
    });

    it('should return 400 for unclear prompts', () => {
      return request(app.getHttpServer())
        .post('/intent/query')
        .set('x-api-key', API_KEY)
        .send({
          prompt: 'random text',
        })
        .expect(400)
        .expect((res) => {
          expect(res.body).toHaveProperty('error');
          expect(res.body).toHaveProperty('hints');
        });
    });
  });
});
