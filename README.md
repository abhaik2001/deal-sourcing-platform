# DealPulse AI — AI-Powered Deal-Sourcing & Research Intelligence Platform

An end-to-end market intelligence platform built with **Next.js**, **React**, **Node.js**, **Express.js**, **MongoDB**, **Gemini**, and **OpenAI** to extract, score, and semantically search startup and private equity deal signals.

## Key Features
- **AI Deal Signal Extraction & Scoring (`POST /api/deals/analyze`):** Converts unstructured startup news or pitch memos into structured JSON (sector, funding stage, summary, 0–100 deal score, and typed signals) using Google Gemini (`gemini-3.5-flash-lite`) or OpenAI (`gpt-4o-mini`).
- **Anti-Hallucination Guardrails:** Low-temperature prompt templates (`temperature: 0.1`) enforce verbatim `evidenceQuote` extraction, strictly validated by **Zod** schemas before database writes.
- **768-D Semantic Vector Search (`POST /api/deals/search`):** Generates 768-dimensional embeddings (`gemini-embedding-001` / `text-embedding-3-small`) and ranks startups by meaning using MongoDB Atlas `$vectorSearch` with automatic local cosine-similarity fallback and similarity-threshold filtering.
- **Interactive Dashboard (`frontend`):** Next.js + Tailwind CSS UI with live backend/DB health status, multi-provider deal analyzer, semantic search latency metrics, and signal evidence cards.

## Project Structure
```text
deal-sourcing-platform/
├── backend/
│   ├── src/
│   │   ├── models/       # Mongoose Deal & Signal schemas + compound indexes
│   │   ├── prompts/      # Anti-hallucination prompt templates
│   │   ├── routes/       # /api/deals (list, create, analyze, search, get by id)
│   │   ├── schemas/      # Strict Zod validation schemas
│   │   ├── services/     # MongoDB connection, AI service, 768-D embeddings
│   │   └── index.js      # Express server + /api/health
│   └── tests/            # Node built-in unit tests (node --test)
└── frontend/
    └── src/
        ├── app/          # Next.js App Router dashboard
        └── components/   # Reusable DealCard UI component
```

## Local Setup

### 1. Backend
```bash
cd backend
npm install
```
Create `backend/.env` (see `backend/.env.example`):
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
GEMINI_API_KEY=your_gemini_api_key
OPENAI_API_KEY=your_openai_api_key
```
Start the API & run unit tests:
```bash
npm run dev
npm test
```

### 2. Frontend
```bash
cd frontend
npm install
```
Create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```
Start the dashboard at `http://localhost:3000`:
```bash
npm run dev
```
