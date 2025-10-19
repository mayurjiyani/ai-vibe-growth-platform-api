# AI Vibe Growth Platform API

A Marketing Intelligence API with campaign performance metrics and natural language prompt parsing capabilities. Built with NestJS and TypeScript.

## Features

- **Campaign Management**: CRUD operations for marketing campaigns with performance tracking
- **KPI Calculations**: Server-side computation of CTR, CVR, CPC, and CPA metrics
- **Natural Language Queries**: Intent parser that converts plain English prompts into structured queries (no external AI required)
- **Health Monitoring**: Real-time service health with P95 latency tracking and error rate monitoring
- **Rate Limiting**: Built-in protection against abuse
- **API Key Authentication**: Secure access control
- **OpenAPI Documentation**: Auto-generated Swagger documentation
- **Server-Sent Events**: Real-time health metrics streaming

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: NestJS 10
- **Validation**: class-validator + Zod
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest with Supertest
- **Code Quality**: ESLint + Prettier

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Git

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd ai-vibe-growth-platform

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env and set your API key
# API_KEY=your-secret-api-key-here
```

### Running the Application

```bash
# Development mode with hot-reload
npm run start:dev

# Production build
npm run build
npm run start:prod

# The API will be available at http://localhost:3000
# Swagger docs at http://localhost:3000/docs
```

### Environment Variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# API Security
API_KEY=dev-api-key-12345

# Rate Limiting
RATE_LIMIT_TTL=60
RATE_LIMIT_MAX=100
```

## API Endpoints

### Authentication

All endpoints (except `/health` and `/docs`) require an API key:

```bash
x-api-key: your-api-key-here
```

### Core Endpoints

#### 1. GET /campaigns

List campaigns with filters and pagination.

**Query Parameters:**
- `status` (optional): Filter by `active` or `paused`
- `dateFrom` (optional): Start date (YYYY-MM-DD)
- `dateTo` (optional): End date (YYYY-MM-DD)
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Example:**
```bash
curl -H "x-api-key: dev-api-key-12345" \
  "http://localhost:3000/campaigns?status=active&page=1&limit=5"
```

**Response:**
```json
{
  "campaigns": [
    {
      "id": "cmp_001",
      "name": "App Install – India",
      "status": "active",
      "channel": "meta",
      "createdAt": "2025-09-15T00:00:00Z",
      "stats": [...],
      "kpis": {
        "ctr": 0.0215,
        "cvr": 0.0725,
        "cpc": 0.1875,
        "cpa": 2.5014
      }
    }
  ],
  "total": 15,
  "page": 1,
  "limit": 5,
  "totalPages": 3
}
```

#### 2. GET /campaigns/:id

Get detailed campaign information including metrics series.

**Example:**
```bash
curl -H "x-api-key: dev-api-key-12345" \
  "http://localhost:3000/campaigns/cmp_001"
```

#### 3. GET /metrics/summary

Get aggregated metrics across all campaigns.

**Example:**
```bash
curl -H "x-api-key: dev-api-key-12345" \
  "http://localhost:3000/metrics/summary"
```

**Response:**
```json
{
  "totalImpressions": 5847234,
  "totalClicks": 123456,
  "totalConversions": 8945,
  "totalSpend": 25678.50,
  "averageCTR": 0.0211,
  "averageCVR": 0.0724,
  "averageCPC": 0.2080,
  "averageCPA": 2.8711,
  "bestCTR": { "id": "cmp_014", "name": "Flash Sale – Mexico", "ctr": 0.0289 },
  "bestCVR": { "id": "cmp_008", "name": "Video Ads – Brazil", "cvr": 0.0891 },
  "worstCTR": { "id": "cmp_013", "name": "Product Demo – Netherlands", "ctr": 0.0145 },
  "worstCVR": { "id": "cmp_013", "name": "Product Demo – Netherlands", "cvr": 0.0523 }
}
```

#### 4. POST /events

Ingest daily statistics for a campaign.

**Example:**
```bash
curl -X POST -H "x-api-key: dev-api-key-12345" \
  -H "Content-Type: application/json" \
  -d '{
    "campaignId": "cmp_001",
    "stats": {
      "date": "2025-11-01",
      "impressions": 150000,
      "clicks": 3000,
      "conversions": 225,
      "spend": 600.50
    }
  }' \
  "http://localhost:3000/events"
```

#### 5. GET /health

Health check endpoint (public, no API key required).

**Example:**
```bash
curl "http://localhost:3000/health"
```

**Response:**
```json
{
  "status": "ok",
  "uptime": 3600,
  "p95Latency": 45,
  "errorRate": 0.0012,
  "totalRequests": 1523,
  "timestamp": "2025-10-19T10:30:00.000Z"
}
```

#### 6. GET /health/stream (Bonus Feature)

Server-Sent Events stream for real-time health monitoring. Emits health snapshots every 10 seconds.

**Example:**
```bash
curl -N "http://localhost:3000/health/stream"
```

### Intent API

#### POST /intent/query

Convert natural language prompts into structured campaign queries.

**Supported Patterns:**

| Prompt Example | Parsed Intent |
|---------------|---------------|
| "show top campaigns by ctr" | Sort by CTR descending, limit 5 |
| "list paused campaigns" | Filter status=paused |
| "best performing campaign" | Sort by conversions descending |
| "last 7 days" | Filter date range |
| "worst cvr this week" | Sort by CVR ascending, filter this week |
| "top 10 active campaigns by conversions last 30 days" | Complex multi-filter query |

**Example:**
```bash
curl -X POST -H "x-api-key: dev-api-key-12345" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "show top campaigns by ctr last 7 days"}' \
  "http://localhost:3000/intent/query"
```

**Response:**
```json
{
  "prompt": "show top campaigns by ctr last 7 days",
  "intent": {
    "sortBy": "ctr",
    "sortOrder": "desc",
    "limit": 5,
    "dateFrom": "2025-10-12",
    "dateTo": "2025-10-19"
  },
  "results": [...],
  "count": 5
}
```

**Error Response (unclear prompt):**
```json
{
  "error": "Unable to parse prompt",
  "details": ["Could not understand the query intent"],
  "hints": [
    "Try: \"show top campaigns by ctr\"",
    "Try: \"list paused campaigns\"",
    "Try: \"best performing campaign\"",
    "Try: \"campaigns from last 7 days\""
  ]
}
```

## KPIs Explained

The API calculates the following Key Performance Indicators:

- **CTR** (Click-Through Rate): `clicks / impressions` - Measures ad engagement
- **CVR** (Conversion Rate): `conversions / clicks` - Measures conversion efficiency
- **CPC** (Cost Per Click): `spend / clicks` - Cost to acquire a click
- **CPA** (Cost Per Acquisition): `spend / conversions` - Cost to acquire a conversion

All KPIs are calculated server-side and aggregated from daily statistics.

## Testing

```bash
# Run unit tests
npm test

# Run tests with coverage
npm run test:cov

# Run e2e tests
npm run test:e2e

# Watch mode
npm run test:watch
```

**Test Coverage:**
- ✅ Unit tests for KPI calculation service
- ✅ Unit tests for intent parser with 20+ scenarios
- ✅ Integration tests for all endpoints
- ✅ API key authentication tests
- ✅ Validation and error handling tests

Current coverage: >80% statements and branches for core modules.

## Documentation

### Swagger/OpenAPI

Interactive API documentation is available at:
- **Swagger UI**: http://localhost:3000/docs
- **OpenAPI Spec**: `openapi.json` (auto-generated on startup)

### Postman Collection

Import `postman-collection.json` to test all endpoints with pre-configured requests.

**Collection includes:**
- All campaign endpoints with filters
- Metrics summary
- Event ingestion
- Intent queries with various prompt examples
- Health checks

Set the `baseUrl` variable to your API URL (default: `http://localhost:3000`).

## Design Choices

### 1. In-Memory Data Store

**Choice**: Used in-memory array for campaign data instead of a database.

**Rationale**:
- Simplifies deployment and reduces dependencies
- Sufficient for the assignment scope
- Fast read/write operations (<10ms)
- Easy to seed with realistic data

**Trade-offs**:
- Data doesn't persist across restarts
- Not suitable for production at scale
- No transaction support

**Future**: Could easily migrate to PostgreSQL/MongoDB with minimal refactoring (service layer abstraction).

### 2. Intent Parser Implementation

**Choice**: Built a regex/keyword-based parser instead of using an LLM.

**Rationale**:
- Assignment explicitly requested "no external AI"
- Deterministic and testable behavior
- Zero latency overhead
- No API costs or rate limits

**Implementation**:
- Pattern matching for sorting, filtering, and date ranges
- Extensive test coverage (20+ scenarios)
- Clear error messages with helpful hints

**Trade-offs**:
- Limited to predefined patterns
- Cannot handle completely novel phrasings
- Requires manual pattern updates for new queries

**Future**: Could integrate Claude/GPT for more sophisticated NLU while keeping the parser as a fast path for common queries.

### 3. Health Tracking

**Choice**: Rolling window of last 1000 requests for P95 calculation.

**Rationale**:
- Provides recent performance snapshot
- Memory efficient (bounded size)
- Fast P95 calculation without external dependencies

**Trade-offs**:
- Not as accurate as a proper APM tool
- Doesn't track historical trends

**Future**: Integrate with DataDog, New Relic, or Prometheus for production monitoring.

### 4. Rate Limiting

**Choice**: In-memory throttling with NestJS Throttler.

**Rationale**:
- Simple setup
- Sufficient for single-instance deployment
- Configurable via environment variables

**Trade-offs**:
- Doesn't work across multiple instances (need Redis)
- Resets on server restart

### 5. API Key Authentication

**Choice**: Simple header-based API key.

**Rationale**:
- Easy to implement and test
- Sufficient for the assignment
- No complex auth flows needed

**Trade-offs**:
- Not as secure as JWT/OAuth2
- No user management or role-based access

**Future**: Implement JWT with refresh tokens for production.

## Performance

All endpoints meet the <150ms P95 requirement on local development:

- GET /campaigns: ~15-25ms
- GET /campaigns/:id: ~5-10ms
- GET /metrics/summary: ~20-30ms
- POST /intent/query: ~20-35ms
- POST /events: ~5-10ms

Tested with 15 campaigns and 45+ days of statistics per campaign.

## Security

### Implemented

✅ API key authentication on all protected endpoints
✅ Input validation with class-validator
✅ Rate limiting (100 req/min by default)
✅ CORS enabled
✅ Error messages don't leak sensitive information
✅ No eval() or dynamic code execution

### Production Considerations

- Store API keys in secrets manager (AWS Secrets Manager, Vault)
- Use HTTPS only
- Implement request signing
- Add API gateway (Kong, AWS API Gateway)
- Enable audit logging
- Set up WAF rules

## Deployment

### Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Deploy
railway up

# Set environment variables
railway variables set API_KEY=your-production-api-key
```

### Render

1. Create a new Web Service
2. Connect your GitHub repository
3. Build Command: `npm install && npm run build`
4. Start Command: `npm run start:prod`
5. Add environment variables in Render dashboard

### Docker (Optional)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3000
CMD ["node", "dist/main"]
```

## License

MIT
