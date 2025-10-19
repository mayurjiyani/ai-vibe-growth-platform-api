#!/bin/bash

# Quick test script for AI Vibe Growth Platform API
# Make sure the server is running on http://localhost:3000

API_KEY="dev-api-key-12345"
BASE_URL="http://localhost:3000"

echo "🧪 Testing AI Vibe Growth Platform API"
echo "======================================="
echo ""

# Test 1: Health Check (No API Key)
echo "1️⃣  Testing Health Check (no auth required)..."
curl -s $BASE_URL/health | head -c 200
echo ""
echo ""

# Test 2: List Campaigns
echo "2️⃣  Testing List Campaigns..."
curl -s -H "x-api-key: $API_KEY" "$BASE_URL/campaigns?limit=3" | head -c 300
echo ""
echo ""

# Test 3: Get Campaign by ID
echo "3️⃣  Testing Get Campaign by ID..."
curl -s -H "x-api-key: $API_KEY" "$BASE_URL/campaigns/cmp_001" | head -c 300
echo ""
echo ""

# Test 4: Metrics Summary
echo "4️⃣  Testing Metrics Summary..."
curl -s -H "x-api-key: $API_KEY" "$BASE_URL/metrics/summary" | head -c 300
echo ""
echo ""

# Test 5: Intent Query - Top CTR
echo "5️⃣  Testing Intent Query (top campaigns by ctr)..."
curl -s -X POST -H "x-api-key: $API_KEY" -H "Content-Type: application/json" \
  -d '{"prompt": "show top campaigns by ctr"}' \
  "$BASE_URL/intent/query" | head -c 300
echo ""
echo ""

# Test 6: Intent Query - Paused Campaigns
echo "6️⃣  Testing Intent Query (paused campaigns)..."
curl -s -X POST -H "x-api-key: $API_KEY" -H "Content-Type: application/json" \
  -d '{"prompt": "list paused campaigns"}' \
  "$BASE_URL/intent/query" | head -c 300
echo ""
echo ""

# Test 7: Intent Query - Last 7 Days
echo "7️⃣  Testing Intent Query (last 7 days)..."
curl -s -X POST -H "x-api-key: $API_KEY" -H "Content-Type: application/json" \
  -d '{"prompt": "show top campaigns by ctr last 7 days"}' \
  "$BASE_URL/intent/query" | head -c 300
echo ""
echo ""

# Test 8: Ingest Event
echo "8️⃣  Testing Event Ingestion..."
curl -s -X POST -H "x-api-key: $API_KEY" -H "Content-Type: application/json" \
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
  "$BASE_URL/events"
echo ""
echo ""

# Test 9: Missing API Key (Should Fail)
echo "9️⃣  Testing Missing API Key (should return 401)..."
curl -s -w "\nHTTP Status: %{http_code}\n" "$BASE_URL/campaigns" | head -c 100
echo ""
echo ""

echo "✅ All tests completed!"
echo ""
echo "📖 View full API documentation at: $BASE_URL/docs"
echo "📊 View OpenAPI spec: openapi.json"
echo "📮 Import Postman collection: postman-collection.json"
