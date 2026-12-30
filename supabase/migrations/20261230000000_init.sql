-- Graffo Phase 3 Schema: Auth allow-list, cloud progress sync, sketchbook, QR capture handoff, and AI quota
-- Apply in Supabase SQL Editor or via Supabase Management API.

-- 1. Closed-beta allow-list (matches offerwatch pattern)
create table if not exists public.allowed_users (
  email text primary key,
  role text not null default 'member',
  created_at timestamptz not null default now()
);

alter table public.allowed_users enable row level security;

create or replace function public.is_allowed()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.allowed_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 2. User progress & spiral cycle state
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state_json jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.user_profiles enable row level security;

create policy "Allowed users manage own profile"
  on public.user_profiles
  for all
  using (auth.uid() = user_id and public.is_allowed())
  with check (auth.uid() = user_id and public.is_allowed());

-- 3. Sketchbook entries (compressed WebP stored in Storage bucket or inline data URL fallback)
create table if not exists public.sketchbook_entries (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  unit_id text not null,
  source text not null default 'paper-photo',
  storage_path text,
  image_data_url text,
  eval_mode text,
  score integer,
  feedback_json jsonb,
  self_check_note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_sketchbook_entries_user_created
  on public.sketchbook_entries (user_id, created_at desc);

alter table public.sketchbook_entries enable row level security;

create policy "Allowed users manage own sketches"
  on public.sketchbook_entries
  for all
  using (auth.uid() = user_id and public.is_allowed())
  with check (auth.uid() = user_id and public.is_allowed());

-- 4. Ephemeral QR Desktop-to-Phone capture handoff sessions (10-minute TTL)
create table if not exists public.capture_sessions (
  token text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  status text not null default 'pending' check (status in ('pending', 'uploaded', 'expired')),
  image_data_url text,
  expires_at timestamptz not null default (now() + interval '10 minutes'),
  created_at timestamptz not null default now()
);

create index if not exists idx_capture_sessions_expires
  on public.capture_sessions (expires_at);

alter table public.capture_sessions enable row level security;

create policy "Allowed users manage own capture sessions"
  on public.capture_sessions
  for all
  using (auth.uid() = user_id and public.is_allowed())
  with check (auth.uid() = user_id and public.is_allowed());

-- Phone-side unauthenticated RPCs (strictly scoped by single-use token + 10-min TTL)
create or replace function public.check_capture_session(p_token text)
returns table (lesson_id text, status text, expires_at timestamptz)
language sql
security definer
stable
as $$
  select cs.lesson_id, cs.status, cs.expires_at
  from public.capture_sessions cs
  where cs.token = p_token
    and cs.expires_at > now()
  limit 1;
$$;

create or replace function public.submit_capture_session(p_token text, p_image_data_url text)
returns boolean
language plpgsql
security definer
as $$
declare
  updated_rows integer;
begin
  if length(coalesce(p_image_data_url, '')) < 32 or length(p_image_data_url) > 4500000 then
    return false;
  end if;

  update public.capture_sessions
  set status = 'uploaded',
      image_data_url = p_image_data_url
  where token = p_token
    and status = 'pending'
    and expires_at > now();

  get diagnostics updated_rows = row_count;
  return updated_rows = 1;
end;
$$;

grant execute on function public.check_capture_session(text) to anon, authenticated;
grant execute on function public.submit_capture_session(text, text) to anon, authenticated;

-- Enable Realtime on capture_sessions so Desktop receives phone photos immediately
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'capture_sessions'
  ) then
    alter publication supabase_realtime add table public.capture_sessions;
  end if;
end $$;

-- 5. Daily Gemini Vision API usage quota (written by server via service role)
create table if not exists public.ai_usage_daily (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null default current_date,
  count integer not null default 0,
  primary key (user_id, usage_date)
);

alter table public.ai_usage_daily enable row level security;

create policy "Users can view own daily AI quota"
  on public.ai_usage_daily
  for select
  using (auth.uid() = user_id and public.is_allowed());

-- 6. Storage bucket for sketchbook images
insert into storage.buckets (id, name, public)
values ('sketchbook', 'sketchbook', false)
on conflict (id) do nothing;

create policy "Allowed users access own sketchbook folder"
  on storage.objects
  for all
  using (
    bucket_id = 'sketchbook'
    and public.is_allowed()
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'sketchbook'
    and public.is_allowed()
    and (storage.foldername(name))[1] = auth.uid()::text
  );
