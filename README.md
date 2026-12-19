# Nemo – AI personal finance companion

Nemo is a mobile finance companion built with Expo / React Native / TypeScript, FastAPI, Supabase, Gemini and a selective LangGraph AI workflow.

## Repository layout

- `mobile/` – implemented feature-first Expo Router frontend. Routes live in `app/`; screen implementations and reusable feature components live in `src/features/`; shared UI, API/auth services, state, theme, types and utilities live under `src/`.
- `backend/` – modular FastAPI backend with API routes, schemas, repositories, services, custom application orchestrators and a LangGraph-based AI workflow.
- `supabase/schema.sql` – initial PostgreSQL schema.

## Setup

1. For a fresh Supabase project, run `supabase/schema.sql`. For your existing NEMO project, run only `supabase/migrations/20261219_statement_import.sql` in SQL Editor. Verify the **private** Storage bucket `bank-statements` exists.
2. Configure and run the backend using `backend/README.md`.
3. Configure and run the mobile app using `mobile/README.md`.

The mobile app must use only the Supabase anon/publishable key. Keep the service-role key on the backend.

## Frontend currently implemented

- Welcome/intro screen, sign-in and sign-up screens.
- Three-step onboarding: display name, optional monthly-income estimate and currency, and optional PDF/CSV statement upload and transaction review. Manual-only onboarding is supported.
- Dashboard with calculated money-left, income, expenses, category breakdown, recent transactions and a Nemo insight. Values are presented as recorded/entered information, not live bank data.
- Activity screen with income/expense filters, add transaction, list and delete.
- Plan screen with monthly budget creation/listing and savings goal creation/listing.
- Nemo chat screen with prompt suggestions, loading/thinking state and Gemini-backed API call.
- Profile screen with editable profile fields and sign-out.
- Shared components for cards, inputs, buttons, chips, progress bars, empty/loading states, section headings and Nemo mascot marker.
- Shared API/auth/storage clients, session provider, domain types, theme, constants and formatting utilities.

## Backend integration boundaries

The frontend uses the endpoints currently present in the FastAPI backend: profile, dashboard, transactions (list/create/delete), budgets (list/create), goals (list/create), chat and statement upload, extraction and review/import.

- Transaction editing is not exposed because there is no update endpoint yet.
- Chat messages remain in local screen state; there is no persistent conversation-history API yet.
- PDF/CSV selection, authenticated upload, text extraction, duplicate screening and user-approved transaction import are implemented. Scanned PDF OCR is not included.
- Budget limits can be created and listed. Actual category spend vs limit is not returned by the backend, so the interface does not invent a usage percentage.
- Notifications/push delivery, production RLS policies, rate limiting, end-to-end testing and deployment hardening remain future work.
- The dashboard is calculated from recorded transactions and the entered monthly income; it is not a live bank balance.

## Quality checks

Run `npm install` in `mobile/`, then `npm run typecheck` and `npx expo start`. Run the app on Android/iOS and validate API calls against a configured FastAPI server and Supabase project before the demo.
