# Project Management Standards Comparison Platform

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-4169E1?logo=postgresql&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4-412991?logo=openai&logoColor=white)
![Live](https://img.shields.io/badge/Live-pmproject--analysis.vercel.app-10B981?style=flat-square)

**Live demo:** [pmproject-analysis.vercel.app](https://pmproject-analysis.vercel.app)

A research-driven web platform for comparing the four major project management standards: **PMBOK**, **PRINCE2**, **ISO 21500**, and **ISO 21502**. The backend indexes the official guides into page- and topic-level chunks; the frontend lets you browse, compare coverage, and ask questions across standards.

## Features

- **Standards library** — browse PMBOK, PRINCE2, ISO 21500, and ISO 21502 chapter by chapter, with page ranges and topic trees.
- **Topic coverage maps** — see which standard covers a given concept and jump straight to the relevant pages.
- **AI answers with citations** — ask a question and receive an answer synthesised from the indexed guides, with page and standard references.
- **Multi-topic generation** — combine several topics into one comparative brief.
- **Search suggestions** — autocomplete over indexed topics and chunks.
- **Analytics dashboard** — charts for coverage and comparison statistics.
- **Question history & templates** — save useful prompts and revisit previous analyses.
- **Supabase-backed database** with SQL migrations for books, topics, and user data.

## Architecture

```text
React + Vite frontend (:5173)
   │  REST /api/* (Axios)
   ▼
Express API (:5000)
   ├─ PostgreSQL (Supabase)  → standards, books, chunks, topics, usage history
   ├─ OpenAI                 → answers, comparisons, multi-topic briefs
   └─ output_json chunks     → pre-processed guide content
```

## Getting started

The project has two independent services: `backend/` and `frontend/`.

### 1. Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
DATABASE_URL=postgresql://user:pass@host:5432/dbname
OPENAI_API_KEY=sk-...
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-role-key
```

Run migrations and seed, then start the server:

```bash
npm run db:migrate
npm run db:seed
npm run db:check
npm run dev
```

The API listens on `http://localhost:5000`; the health check is `GET /health`.

### 2. Frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Set `VITE_API_URL` if the API is not on `http://localhost:5000`.

### Scripts

**Backend:** `npm run dev`, `npm run start`, `npm run db:migrate`, `npm run db:seed`, `npm run db:check`

**Frontend:** `npm run dev`, `npm run build`, `npm run lint`, `npm run preview`

## API overview

| Area | Sample routes |
| --- | --- |
| Books & pages | `GET /api/books/available`, `GET /api/books/:standard`, `GET /api/books/:standard/pages/:startPage/:endPage` |
| Topics | `GET /api/topics`, `GET /api/topics/suggest/:query`, `POST /api/topics` |
| Comparison | `GET /api/topics/coverage`, `GET /api/topics/categories` |
| AI generation | `POST /api/generate`, `POST /api/multi-topic`, `POST /api/validate` |
| History | `GET /api/history`, `GET /api/statistics`, `GET /api/templates` |

## Project structure

```text
PM-Project/
├── backend/
│   ├── books/            # Source PDFs (PMBOK, PRINCE2, ISO 21500, ISO 21502)
│   ├── output_json/      # Pre-chunked guide content
│   ├── database/         # SQL migrations for tables
│   ├── server/           # Express app, routes, services
│   └── package.json
├── frontend/
│   ├── src/
│   ├── vercel.json
│   └── package.json
└── README.md
```

## Tech stack

- **Backend:** Node.js, Express, PostgreSQL (`pg`), Supabase, OpenAI, Helmet, compression, express-rate-limit, Morgan
- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Framer Motion, Recharts, Lucide icons, React Markdown, react-syntax-highlighter
- **Deployment:** Frontend on Vercel; API on any Node host with access to PostgreSQL and OpenAI

## Notes

- The standards PDFs and `output_json` chunks are committed so the content can be inspected without running the ingest pipeline.
- Keep `OPENAI_API_KEY` and `SUPABASE_SERVICE_KEY` on the server only.
