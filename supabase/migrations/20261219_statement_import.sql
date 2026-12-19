-- Run this migration once in Supabase SQL Editor on the existing NEMO project.
-- It extends the current schema without deleting existing records.

alter table public.bank_statements
  add column if not exists file_type text not null default 'pdf',
  add column if not exists extraction_error text,
  add column if not exists extracted_count integer not null default 0,
  add column if not exists imported_count integer not null default 0,
  add column if not exists duplicate_count integer not null default 0;

alter table public.transactions
  add column if not exists statement_id uuid references public.bank_statements(id) on delete set null,
  add column if not exists import_fingerprint text;

create unique index if not exists transactions_user_import_fingerprint_uidx
  on public.transactions(user_id, import_fingerprint);

create table if not exists public.statement_items (
  id uuid primary key default gen_random_uuid(),
  statement_id uuid not null references public.bank_statements(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  transaction_date date not null,
  description text not null,
  kind text not null check (kind in ('income', 'expense')),
  amount numeric(14,2) not null check (amount > 0),
  category text not null default 'Other',
  balance numeric(14,2),
  reference text,
  fingerprint text not null,
  status text not null default 'pending' check (status in ('pending', 'duplicate', 'imported', 'ignored')),
  created_at timestamptz not null default now()
);

create index if not exists statement_items_user_statement_idx
  on public.statement_items(user_id, statement_id, transaction_date);

alter table public.statement_items enable row level security;
-- Backend uses its server-only service-role key and filters every operation by user_id.
-- Do not expose statement_items directly to the mobile client without auth.uid() policies.
