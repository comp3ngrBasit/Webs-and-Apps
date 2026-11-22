-- Contact inquiries table. Run in the Supabase SQL editor.
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  company text,
  project_type text not null,
  budget text,
  message text not null,
  user_agent text,
  status text not null default 'new'
);

-- Lock the table down: only the service role (used server-side) can write/read.
alter table public.inquiries enable row level security;
