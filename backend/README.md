# Nemo backend

FastAPI backend for the Nemo React Native + Expo app. The backend is organised into API routes, schemas, orchestrators, services, repositories, core infrastructure and an AI workflow.

## Architecture

```text
Mobile app
  -> FastAPI routes (request/response, auth dependency)
    -> Orchestrators (coordinate use cases)
      -> Services (business rules and calculations)
        -> Repositories (Supabase persistence)
          -> Supabase PostgreSQL / Storage

Nemo chat:
FastAPI chat route -> ChatOrchestrator -> LangGraph workflow
  -> load verified financial context -> Gemini response generation
```

### Design decisions

- **Custom Python orchestration** is used for application workflows (onboarding, transactions, financial dashboard and statement upload). These workflows are ordinary Python classes and functions; no workflow framework is needed for simple CRUD.
- **LangGraph** is used only for Nemo's AI conversation workflow, where steps may grow to include routing, tool calls, clarification and human approval.
- **LangChain is not required** in this starter. Gemini is called through Google's `google-genai` SDK from `AIService`.
- Financial calculations are performed by Python services, not by Gemini. The LLM receives the calculated summary as context.
- The current graph uses `MemorySaver` for local development. It is not durable across restarts and does not yet implement persisted conversation history. Before production, use a durable LangGraph checkpointer, authenticated per-conversation thread IDs, and explicit chat-history storage/retention rules.
- Statement upload supports digitally generated PDFs and CSV files. Extracted rows are staged for review, duplicate-screened, and imported into the existing transactions table only after user confirmation. Scanned-PDF OCR is not included.

## Backend layout

```text
app/
├── main.py                    # FastAPI app bootstrap and router registration
├── core/                      # settings, database clients, authentication
├── api/
│   ├── dependencies.py
│   └── routes/                 # HTTP endpoints only
├── schemas/                    # Pydantic request validation
├── orchestrators/              # use-case/workflow coordination
├── services/                   # business rules and financial calculations
├── repositories/               # Supabase queries and persistence
├── ai/                         # LangGraph state, nodes and graph
└── utils/
tests/
```

## Setup

Use Python 3.11 or newer.

```bash
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env  # Windows; on macOS/Linux use: cp .env.example .env
```

Fill `.env` with your Supabase project URL, anon key and service-role key. Add a Gemini API key to enable AI responses. **Never put the Supabase service-role key in the Expo app or commit `.env`.**

Run from the `backend` directory:

```bash
uvicorn app.main:app --reload
```

API docs: `http://127.0.0.1:8000/docs`

## Supabase setup

1. For a fresh project, run `../supabase/schema.sql`. For the existing NEMO project, run `../supabase/migrations/20261219_statement_import.sql` once.
2. Verify that a **private** Storage bucket named `bank-statements` exists.
3. Keep the service-role key server-side only. The backend scopes data queries by the authenticated user ID; review RLS policies before production and test isolation between users.

## API routes

- `GET /health`
- `GET, PUT /api/profile`
- `GET, POST, DELETE /api/transactions`
- `GET /api/dashboard`
- `GET, POST /api/budgets`
- `GET, POST /api/goals`
- `POST /api/statements/upload` (PDF/CSV extraction and preview)
- `GET /api/statements/{statement_id}` (review staged rows)
- `POST /api/statements/{statement_id}/confirm` (import selected rows)
- `POST /api/statements/{statement_id}/ignore` (discard pending rows)
- `POST /api/chat`

All `/api/*` routes require `Authorization: Bearer <Supabase access token>`.

## Important MVP limitations

- No transaction edit endpoint yet.
- Statement parsing is format-dependent; test PDF layouts from the banks you intend to support. CSV is the fallback when a PDF cannot be parsed confidently. Only confirmed rows enter the financial transaction table.
- Chat history is not persisted as product conversation history.
- The in-memory graph checkpointer is development-only.
- Add tests, RLS policies, rate limiting, request logging without sensitive data, upload malware/content scanning, and production secret management before deployment.
