# Nemo PDF/CSV statement import

This update adds a review-before-import pipeline for text-based PDF and CSV bank statements. It reuses FastAPI, Supabase Storage/PostgreSQL, the existing transaction table, and the existing LangGraph/Gemini response workflow. It does not add a vector database, OCR, Docker, or another LLM.

## Supported files

- `.pdf`: digitally generated PDFs with selectable text. Scanned/image-only PDFs and password-protected PDFs are not supported in this version.
- `.csv`: a header row with date, description/narration, and either debit/credit columns or a signed amount column. For a signed amount-only export, negative means debit/expense and positive means credit/income; confirm the bank's export convention before import.
- Maximum file size: configured by `MAX_STATEMENT_SIZE_MB` (default 10 MB).
- Maximum extracted rows per upload: 1,000.

PDF layouts differ by bank. The parser supports common row-based layouts and validates whether debit/credit direction can be determined. If it cannot confidently parse a layout, it returns an error and recommends CSV export rather than silently guessing.

## One-time Supabase setup

1. Open the existing **NEMO** Supabase project.
2. Open SQL Editor.
3. Run `supabase/migrations/20261219_statement_import.sql` once.
4. In Storage, verify that a **private** bucket named `bank-statements` exists. Keep it private; the backend accesses it using the server-only service-role key.
5. Do not put the service-role key in `mobile/.env` or commit either `.env` file.

The migration adds import metadata to `bank_statements` and `transactions`, creates `statement_items` for staged extracted rows, and adds a uniqueness index used to prevent repeat imports. It preserves existing records. The complete `supabase/schema.sql` also includes these additions for a fresh installation.

## Backend setup

From `backend` with the project's Python 3.11 virtual environment active:

```powershell
python -m pip install -r requirements.txt
python -m compileall app
python -m pip install pytest  # optional, to run the included parser tests
python -m pytest -q
uvicorn app.main:app --reload --host 0.0.0.0
```

`pypdf==5.1.0` was added for selectable-text PDF extraction. CSV parsing uses Python's standard library.

## User flow

1. The user selects a PDF or CSV in onboarding.
2. FastAPI validates size/type and parses transactions.
3. The original document is stored in the private `bank-statements` bucket.
4. Extracted rows are saved in `statement_items` with status `pending` or `duplicate`.
5. The app shows a review list.
6. Only selected pending rows are copied into `transactions` after confirmation. Unselected rows are marked `ignored`; duplicates remain excluded.
7. The existing financial retrieval/context workflow reads confirmed rows from `transactions`. The context composer calculates period totals and category totals deterministically, then passes those verified figures and relevant rows to Gemini.

## CSV examples

Preferred format:

```csv
Date,Narration,Debit,Credit,Balance,Reference
01-12-2026,Salary,,50000.00,50000.00,SAL-001
02-12-2026,Groceries,2500.00,,47500.00,UPI-002
```

A signed amount export is also supported when it includes an `Amount` and `Type` column, or uses the conventional signed amount meaning:

```csv
Date,Description,Amount,Type
01-12-2026,Salary,50000.00,CR
02-12-2026,Groceries,2500.00,DR
```

## Important limitations before public launch

- Parsing is deterministic and format-based, not universal. Test statements from the actual banks you intend to support. PDF layouts vary; CSV export is the fallback when a PDF cannot be safely interpreted.
- Scanned PDF/OCR, spreadsheets, image statements, multi-currency conversion, transfers between a user's own accounts, merchant-level enrichment and automatic bank connection are not included.
- Category assignment is keyword-based and defaults to `Other`; users should review extracted rows before import.
- Amounts are stored as positive numbers with a separate `kind` (`income` or `expense`). Imported bank closing balances are retained in the staging preview only; they are not represented as a live account balance.
- Statement import is available during onboarding and from the Activity screen. Uploaded statement rows can be reviewed before import; this version does not include a full statement-history management screen.
- Perform security checks, user-isolation tests, backup and retention review, and production monitoring before using real financial statements.
