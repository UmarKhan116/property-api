# Property NLP Search API (Express + TypeORM + Swagger)

Simple API that turns a natural-language property query into structured search criteria (via OpenAI), then returns matching results from a small mock Postgres dataset.

## Tech choices
- **Node.js + TypeScript**
- **Express**
- **PostgreSQL**
- **TypeORM**
- **OpenAI** for criteria extraction
- **Swagger** at `/docs`

## Quick start

### 1) Prerequisites
- Node.js 20+
- A running local PostgreSQL instance

### 2) Create the database in Postgres
Create an empty database (TypeORM will create the tables automatically on startup because `synchronize: true` is enabled for this exercise).

Example (psql):

```bash
createdb property_api
```

### 3) Configure env

Copy and edit:
- `.env.example` → `.env`

Required:
- `DATABASE_URL`
- `OPENAI_API_KEY` (required for NLP extraction)

Optional:
- `OPENAI_MODEL` (defaults to `gpt-4o-mini`)
- `PORT` (defaults to `3000`)

### 4) Install and seed

```bash
npm install
npm run seed
```

### 5) Run the API

```bash
npm run dev
```

Swagger:
- `GET /docs`
- `GET /docs.json`

## API usage

### Extract criteria only

```bash
curl -s -X POST http://localhost:3000/extract \
  -H 'Content-Type: application/json' \
  -d '{"query":"brownfield sites over 5 acres in the Midlands under £2m"}' | jq
```

### Search

```bash
curl -s -X POST http://localhost:3000/search \
  -H 'Content-Type: application/json' \
  -d '{"query":"brownfield sites over 5 acres in the Midlands under £2m"}' | jq
```

Response includes:
- `criteria`: extracted filters
- `warnings`: what was missing (and therefore not filtered)
- `results`: matching properties from the mock dataset
- `meta.took_ms`: request latency

## Area normalization rules
- The database stores area canonically as **square feet** (`area_sqft`).
- User queries may include **sq ft** or **acres**.
- Acres are normalized using: \(1 acre = 43,560 sq ft\).
- If a unit or value is missing, the field is set to `null` (the API does not guess).

## Vague query behavior
- If the extractor returns **partial criteria**, `/search` runs with the available filters and returns `warnings`.
- If the extractor returns **no usable criteria** (all fields `null`), `/search` returns **`400`** with guidance.
- If the LLM output fails JSON/schema validation (after one retry), the API returns **`400`** (no guessing).

## Price range behavior
- “under/below/at most £X” populates `max_price_gbp` and filters `price_gbp <= max_price_gbp`.
- “over/above/at least £X” populates `min_price_gbp` and filters `price_gbp >= min_price_gbp`.

## TypeORM synchronize note
This exercise uses `synchronize: true` to keep setup minimal. In production, this should be `false` and migrations should be used.

## Tests

```bash
npm test
```

