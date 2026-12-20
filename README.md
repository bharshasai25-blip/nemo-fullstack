# Nemo – AI-Powered Personal Finance Companion

**Take control of your finances with a little help from AI.**

Nemo is an AI-powered personal finance application designed to help users understand their spending, manage budgets, track savings goals, and make sense of their financial activity through natural conversations.

Instead of relying on AI for financial calculations, Nemo uses Python-based services to calculate financial information and passes verified results to Gemini to generate clear, helpful explanations.

## 🚀 Live Application

**Try Nemo:** https://nemo-frontend-red.vercel.app

**Download Android APK:** https://expo.dev/accounts/harsha001s-team/projects/nemo-finance/builds/55c90200-6a5a-4d34-acc3-3598faf6c432?utm_source=chatgpt.com

**Backend API:** https://nemo-backend-y1m9.onrender.com

**API Documentation:** https://nemo-backend-y1m9.onrender.com/docs

Create an account or sign in to explore the application.

*Note: The free backend hosting may take a little time to respond after a period of inactivity.*

## ✨ What Nemo Can Do

- **Personal Finance Dashboard:** View an overview of your financial activity.
- **Transaction Management:** Add, view, and manage income and expenses.
- **Budget Tracking:** Create budgets and monitor spending.
- **Savings Goals:** Set savings goals and track your progress.
- **Bank Statement Import:** Upload PDF or CSV statements, review extracted transactions, and confirm which records to import.
- **AI Financial Assistant:** Ask questions about your financial activity and receive explanations based on your verified financial data.
- **Chat History:** Retrieve previous conversations stored in the database.

### Sample Bank Statements

You can find synthetic sample statements in the repository to explore the statement-import functionality:

- [Sample CSV statement](samples/nemo_sample_bank_statement.csv)
- [Sample PDF statement](samples/nemo_sample_bank_statement.pdf)

These are fictional test documents and do not contain real banking information.

## 🛠️ Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React Native, Expo, TypeScript |
| Backend | Python, FastAPI |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| File Storage | Supabase Storage |
| AI Model | Google Gemini |
| AI Workflow | LangGraph |
| Deployment | Vercel, Render |

## 🏗️ How Nemo Works

Nemo separates financial calculations, application logic, data persistence, and AI-generated explanations.

### Backend Architecture

```text
React Native / Expo App
          |
          v
     FastAPI Routes
          |
          v
     Orchestrators
          |
          v
       Services
  (Business Logic and
 Financial Calculations)
          |
          v
     Repositories
          |
          v
  Supabase PostgreSQL
     and Storage
```

### AI Conversation Workflow

```text
User Question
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
Helpful Financial Explanation
```

### Key Design Decisions

- **Separation of responsibilities:** API routes handle HTTP requests, orchestrators coordinate application workflows, services contain business logic, and repositories manage database operations.
- **Custom Python orchestration:** Standard application workflows use Python classes and functions instead of introducing an unnecessary workflow framework.
- **LangGraph for AI workflows:** LangGraph manages the conversational workflow and provides room for future routing, tool calls, clarification, and approval steps.
- **Gemini for explanations:** Gemini is used to interpret verified financial context and generate natural-language responses.
- **Deterministic financial calculations:** Calculations are performed by Python services rather than delegated to the LLM. This helps keep financial results consistent and verifiable.
- **Supabase persistence:** PostgreSQL stores application data and chat history, while Supabase Storage handles uploaded statements.

## 📂 Project Structure

```text
nemo-fullstack/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── core/
│   │   ├── api/
│   │   │   └── routes/
│   │   ├── schemas/
│   │   ├── orchestrators/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── ai/
│   │   └── utils/
│   ├── tests/
│   └── requirements.txt
│
├── mobile/
│   ├── app/
│   ├── src/
│   ├── lib/
│   └── package.json
│
├── samples/
│   ├── nemo_sample_bank_statement.csv
│   └── nemo_sample_bank_statement.pdf
│
└── supabase/
    ├── schema.sql
    └── migrations/
```

## ⚙️ Run Locally

### Prerequisites

- Python 3.11 or newer
- Node.js and npm
- A Supabase project
- A Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/bharshasai25-blip/nemo-fullstack.git
cd nemo-fullstack
```

### 2. Set Up the Backend

```bash
cd backend
python -m venv .venv
```

Activate the environment:

**Windows PowerShell**
```powershell
.\.venv\Scripts\Activate.ps1
```

**macOS/Linux**
```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create your environment file:

```powershell
copy .env.example .env
```

Add your Supabase project URL, Supabase anon key, service-role key, and Gemini API key to `.env`.

Start the backend:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at:

`http://localhost:8000`

API documentation:

`http://localhost:8000/docs`

### 3. Set Up the Frontend

Open another terminal:

```bash
cd mobile
npm install
```

Create your local environment file using `.env.example` and configure:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_API_URL=http://localhost:8000`

Start the Expo web application:

```bash
npx expo start --web
```

The frontend will be available at:

`http://localhost:8081`

## 🗄️ Supabase Configuration

For a fresh Supabase project:

1. Run `supabase/schema.sql`.
2. Apply the required migrations in `supabase/migrations/`.
3. Create a private Storage bucket named `bank-statements`.
4. Configure and verify Row Level Security (RLS) policies.
5. Ensure backend database operations are scoped to the authenticated user's ID.

Never expose the Supabase service-role key in the frontend or commit environment files to GitHub.

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| GET, PUT | `/api/profile` | Retrieve and update profile |
| GET, POST, DELETE | `/api/transactions` | Manage transactions |
| GET | `/api/dashboard` | Retrieve dashboard data |
| GET, POST | `/api/budgets` | Retrieve and create budgets |
| GET, POST | `/api/goals` | Retrieve and create savings goals |
| POST | `/api/statements/upload` | Upload and extract a statement |
| GET | `/api/statements/{statement_id}` | Retrieve staged transactions |
| POST | `/api/statements/{statement_id}/confirm` | Confirm selected transactions |
| POST | `/api/statements/{statement_id}/ignore` | Discard a pending statement |
| POST | `/api/chat` | Send a message to Nemo |
| GET | `/api/chat/history` | Retrieve saved chat history |

All `/api/*` endpoints require a valid Supabase access token:

```http
Authorization: Bearer <Supabase access token>
```

## ⚠️ Current Limitations

Nemo is an evolving project, and some capabilities are still being improved.

- PDF extraction supports digitally generated, text-based statements in supported formats. Scanned PDFs and OCR are not currently supported.
- PDF parsing depends on the bank's statement layout. CSV is a useful alternative when a PDF cannot be parsed reliably.
- Extracted transactions should always be reviewed against the original statement before importing.
- Transaction editing is not currently available through a dedicated API endpoint.
- The LangGraph workflow currently uses an in-memory `MemorySaver` checkpointer, so graph checkpoint state does not survive backend restarts. Chat history is stored separately in Supabase.
- Production hardening still requires further work, including expanded automated tests, RLS verification, rate limiting, upload security checks, and durable graph checkpointing.

## 🔐 Security Notes

- Environment files containing credentials are excluded from Git.
- The Supabase service-role key is used only by the backend.
- The frontend uses the Supabase anon/publishable key.
- Uploaded bank statements are stored in a private Supabase Storage bucket.
- Financial data access should remain scoped to the authenticated user.

## 📌 Future Improvements

- Broader bank statement format support.
- Improved transaction editing and management.
- More advanced AI conversation capabilities.
- Durable LangGraph checkpointing.
- Expanded automated testing and production security controls.

---

**Nemo is an ongoing project focused on combining reliable financial processing with conversational AI to make personal finance easier to understand.**
