create extension if not exists pgcrypto;
create table if not exists public.financial_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text, currency text not null default 'INR',
 monthly_income numeric(14,2) not null default 0 check(monthly_income>=0),
 onboarding_completed boolean not null default false, created_at timestamptz default now()
);
create table if not exists public.transactions (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('income','expense')),
 amount numeric(14,2) not null check(amount>0), category text not null,
 description text, transaction_date date not null default current_date,
 source text not null default 'manual', created_at timestamptz default now()
);
create index if not exists transactions_user_date_idx on public.transactions(user_id,transaction_date desc);
create table if not exists public.budgets (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 category text not null, monthly_limit numeric(14,2) not null check(monthly_limit>0),
 month date not null, created_at timestamptz default now(), unique(user_id,category,month)
);
create table if not exists public.savings_goals (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 name text not null, target_amount numeric(14,2) not null check(target_amount>0),
 saved_amount numeric(14,2) not null default 0 check(saved_amount>=0), target_date date,
 created_at timestamptz default now()
);
create table if not exists public.bank_statements (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 storage_path text not null, original_filename text not null, status text not null default 'uploaded',
 created_at timestamptz default now()
);
alter table public.financial_profiles enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.savings_goals enable row level security;
alter table public.bank_statements enable row level security;
-- All starter app data requests go through FastAPI. Backend scopes each query by authenticated user_id.
-- Add explicit auth.uid() policies before allowing direct table access from the mobile client.

-- Statement extraction/import extension (also supplied as an incremental migration).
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
 on public.transactions(user_id,import_fingerprint);
create table if not exists public.statement_items (
 id uuid primary key default gen_random_uuid(),
 statement_id uuid not null references public.bank_statements(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 transaction_date date not null,
 description text not null,
 kind text not null check(kind in ('income','expense')),
 amount numeric(14,2) not null check(amount>0),
 category text not null default 'Other',
 balance numeric(14,2),
 reference text,
 fingerprint text not null,
 status text not null default 'pending' check(status in ('pending','duplicate','imported','ignored')),
 created_at timestamptz not null default now()
);
create index if not exists statement_items_user_statement_idx
 on public.statement_items(user_id,statement_id,transaction_date);
alter table public.statement_items enable row level security;
