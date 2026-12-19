-- Adds persistent Nemo chat history without changing existing financial tables.
-- Run once in the Supabase SQL Editor for the existing NEMO project.

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (length(trim(content)) > 0),
  created_at timestamptz not null default now()
);

create index if not exists chat_messages_user_created_idx
  on public.chat_messages (user_id, created_at, id);

alter table public.chat_messages enable row level security;

-- Chat history is accessed only through the authenticated FastAPI backend.
-- The service-role key is server-side only and must never be added to the app.
grant usage on schema public to service_role;
grant select, insert on table public.chat_messages to service_role;

-- No anon/authenticated policies are created because the mobile app does not
-- access this table directly. RLS remains enabled.
