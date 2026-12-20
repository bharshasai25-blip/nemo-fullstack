# Nemo Backend – FastAPI & AI Workflow

The backend of **Nemo**, an AI-powered personal finance companion, is built with Python and FastAPI. It handles authentication, financial data operations, statement processing, and AI-powered conversations.

The architecture separates API handling, application orchestration, business logic, data access, and AI workflows. This makes the codebase easier to maintain and extend as the application grows.

## Architecture Overview

Nemo follows a layered backend architecture:

```text
                  Mobile Application
                          |
                          v
                    FastAPI Routes
                          |
                          v
                     Orchestrators
                          |
                          v
                       Services
                (Business Logic)
                          |
                          v
                     Repositories
                          |
                          v
                  Supabase PostgreSQL
                    and Storage
```

Each layer has a specific responsibility:

| Layer | Responsibility |
|---|---|
| API Routes | Handle HTTP requests, responses, validation flow, and authentication dependencies. |
| Schemas | Define and validate request and response data using Pydantic. |
| Orchestrators | Coordinate application use cases and connect the required services and repositories. |
| Services | Implement business rules, financial calculations, and application logic. |
| Repositories | Handle database queries and persistence operations. |
| Core | Manage configuration, database clients, authentication, and shared infrastructure. |
| AI | Contains the LangGraph workflow and AI-related components. |

## AI Conversation Architecture

Nemo uses **LangGraph** to manage its AI conversation workflow and **Google Gemini** to generate natural-language responses.

The workflow retrieves relevant financial information before generating a response. This allows the AI assistant to explain the user's financial activity using application data rather than relying only on general model knowledge.

```text
User Message
     |
     v
FastAPI Chat Endpoint
     |
     v
Chat Orchestrator
     |
     v
LangGraph Workflow
     |
     v
Load Verified Financial Context
     |
     v
Gemini Response Generation
     |
     v
Return Response to User
```

### Key Components

- **Chat API:** Receives user messages and handles the authenticated request.
- **Chat Orchestrator:** Coordinates the conversation workflow and related application operations.
- **LangGraph:** Defines and executes the AI conversation workflow.
- **Financial Context Retrieval:** Loads relevant financial information for the conversation.
- **Gemini:** Generates explanations and responses using the supplied context.
- **Chat Repository:** Stores and retrieves conversation history from Supabase.

### Why LangGraph?

LangGraph is used specifically for the AI conversation workflow, where the processing steps may evolve to include routing, tool calls, clarification, and human approval.

It is not used for every backend operation. Standard application workflows are handled using ordinary Python classes and functions, avoiding unnecessary framework complexity.

### Why Gemini?

Gemini is used for natural-language understanding and response generation. It does not independently calculate financial totals or determine transaction balances.

Financial calculations are performed by deterministic Python services. The resulting information is then provided to Gemini as context for explanations.

## Application Workflows

### 1. Financial Data Management

The backend supports operations involving:

- User financial profiles
- Income and expense transactions
- Budget creation and tracking
- Savings goals
- Dashboard summaries

API routes receive requests, orchestrators coordinate the required operations, services implement the business rules, and repositories communicate with Supabase.

### 2. Bank Statement Processing

Nemo supports importing PDF and CSV bank statements.

The statement-processing workflow follows this general sequence:

```text
Upload PDF / CSV
       |
       v
File Validation
       |
       v
Statement Extraction
       |
       v
Transaction Parsing
       |
       v
Duplicate Screening
       |
       v
Stage Extracted Transactions
       |
       v
User Reviews Transactions
       |
       v
Confirm Selected Records
       |
       v
Save to Transactions Table
```

The review step ensures that extracted records are not automatically imported without user confirmation.

**Current parsing limitations:**

- PDF extraction supports digitally generated PDFs containing selectable text.
- Scanned image-only PDFs and OCR are not currently supported.
- PDF parsing depends on the statement layout and supported formats.
- CSV is an alternative when a PDF cannot be parsed reliably.
- Extracted transactions should be checked against the original statement before importing.

## Database and Storage

Nemo uses Supabase as its backend data platform.

| Component | Purpose |
|---|---|
| Supabase PostgreSQL | Stores profiles, transactions, budgets, savings goals, statement records, and chat history. |
| Supabase Auth | Handles user authentication and access tokens. |
| Supabase Storage | Stores uploaded bank statements in a private bucket. |

Database access is handled through the repository layer.

Authenticated user identity is used to scope financial data operations. Row Level Security (RLS) policies should be reviewed and tested to ensure users cannot access another user's information.

## API Endpoints

All application endpoints under `/api/*` require a valid Supabase access token.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET, PUT | `/api/profile` | Retrieve and update profile |
| GET, POST, DELETE | `/api/transactions` | Retrieve, create, and delete transactions |
| GET | `/api/dashboard` | Retrieve financial dashboard data |
| GET, POST | `/api/budgets` | Retrieve and create budgets |
| GET, POST | `/api/goals` | Retrieve and create savings goals |
| POST | `/api/statements/upload` | Upload and extract a bank statement |
| GET | `/api/statements/{statement_id}` | Retrieve staged statement data |
| POST | `/api/statements/{statement_id}/confirm` | Confirm selected transactions |
| POST | `/api/statements/{statement_id}/ignore` | Discard a pending statement |
| POST | `/api/chat` | Send a message to the AI assistant |
| GET | `/api/chat/history` | Retrieve saved conversation history |

### Authentication

Protected endpoints use the Supabase access token:

```http
Authorization: Bearer <Supabase access token>
```

The backend validates the authenticated user and uses their identity when accessing financial records.

## Backend Project Structure

```text
backend/
│
├── app/
│   ├── main.py
│   │
│   ├── core/
│   │   ├── config.py
│   │   ├── database.py
│   │   └── authentication.py
│   │
│   ├── api/
│   │   ├── dependencies.py
│   │   └── routes/
│   │
│   ├── schemas/
│   │
│   ├── orchestrators/
│   │
│   ├── services/
│   │
│   ├── repositories/
│   │
│   ├── ai/
│   │
│   └── utils/
│
├── tests/
├── requirements.txt
├── .env.example
└── README.md
```

*The structure above represents the main architectural organization; individual files may vary as the project evolves.*

## Technology Stack

| Technology | Usage |
|---|---|
| Python | Backend development and financial business logic |
| FastAPI | REST API framework |
| Pydantic | Request and data validation |
| Supabase | Database, authentication, and file storage |
| PostgreSQL | Relational data persistence |
| Google Gemini | AI response generation |
| LangGraph | AI conversation workflow orchestration |
| Uvicorn | ASGI server |

## Local Setup

### Prerequisites

- Python 3.11 or newer
- A Supabase project
- Google Gemini API key

### 1. Create a Virtual Environment

Run from the `backend` directory:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

On macOS/Linux:

```bash
source .venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a local `.env` file:

```powershell
copy .env.example .env
```

Configure the required variables:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_configured_gemini_model
```

Never commit `.env` or expose the Supabase service-role key in the frontend.

### 4. Run the Backend

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend URL:

`http://localhost:8000`

Interactive API documentation:

`http://localhost:8000/docs`

## Supabase Configuration

For a new Supabase project:

1. Run `../supabase/schema.sql`.
2. Apply the required migrations from `../supabase/migrations/`.
3. Create a private Storage bucket named `bank-statements`.
4. Verify database grants and RLS policies.
5. Test that authenticated users can only access their own financial records.

For an existing Nemo project, apply only migrations that have not already been executed.

## Deployment

The backend is deployed on **Render**.

- Hosting: Render
- Framework: FastAPI
- Server: Uvicorn
- Database: Supabase PostgreSQL
- AI provider: Google Gemini

**Live backend:** https://nemo-backend-y1m9.onrender.com

**API documentation:** https://nemo-backend-y1m9.onrender.com/docs

Health check:

`https://nemo-backend-y1m9.onrender.com/health`

## Current Limitations and Future Improvements

Nemo's backend is an evolving project. Areas for further improvement include:

- Adding a dedicated transaction-edit endpoint.
- Supporting more bank statement formats.
- Improving automated tests and integration coverage.
- Introducing durable LangGraph checkpointing instead of relying on the in-memory `MemorySaver`.
- Expanding production monitoring and error handling.
- Adding rate limiting and stronger upload security checks.
- Reviewing and strengthening RLS policies and user-data isolation.
- Defining explicit chat-history retention and privacy policies.

---

**Nemo Backend** – Built with FastAPI, Supabase, LangGraph, and Google Gemini.
