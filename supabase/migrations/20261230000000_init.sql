-- Graffo Schema (namespaced with graffo_* so it coexists cleanly in a shared Supabase project)
-- Tables: graffo_allowed_users, graffo_profiles, graffo_sketchbook_entries,
--         graffo_capture_sessions, graffo_ai_usage_daily
-- Storage bucket: graffo-sketchbook

-- 1. Closed-beta allow-list (independent from any other app in this Supabase project)
create table if not exists public.graffo_allowed_users (
  email text primary key,
  role text not null default 'member',
  created_at timestamptz not null default now()
);

alter table public.graffo_allowed_users enable row level security;

create or replace function public.graffo_is_allowed()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.graffo_allowed_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

grant execute on function public.graffo_is_allowed() to authenticated;

-- 2. User progress & spiral cycle state
create table if not exists public.graffo_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state_json jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.graffo_profiles enable row level security;

drop policy if exists "Graffo allowed users manage own profile" on public.graffo_profiles;
create policy "Graffo allowed users manage own profile"
  on public.graffo_profiles
  for all
  using (auth.uid() = user_id and public.graffo_is_allowed())
  with check (auth.uid() = user_id and public.graffo_is_allowed());

-- 3. Sketchbook entries
create table if not exists public.graffo_sketchbook_entries (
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

create index if not exists idx_graffo_sketchbook_user_created
  on public.graffo_sketchbook_entries (user_id, created_at desc);

alter table public.graffo_sketchbook_entries enable row level security;

drop policy if exists "Graffo allowed users manage own sketches" on public.graffo_sketchbook_entries;
create policy "Graffo allowed users manage own sketches"
  on public.graffo_sketchbook_entries
  for all
  using (auth.uid() = user_id and public.graffo_is_allowed())
  with check (auth.uid() = user_id and public.graffo_is_allowed());

-- 4. Ephemeral QR Desktop-to-Phone capture handoff sessions (10-minute TTL)
create table if not exists public.graffo_capture_sessions (
  token text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  status text not null default 'pending' check (status in ('pending', 'uploaded', 'expired')),
  image_data_url text,
  expires_at timestamptz not null default (now() + interval '10 minutes'),
  created_at timestamptz not null default now()
);

create index if not exists idx_graffo_capture_sessions_expires
  on public.graffo_capture_sessions (expires_at);

alter table public.graffo_capture_sessions enable row level security;

drop policy if exists "Graffo allowed users manage own capture sessions" on public.graffo_capture_sessions;
create policy "Graffo allowed users manage own capture sessions"
  on public.graffo_capture_sessions
  for all
  using (auth.uid() = user_id and public.graffo_is_allowed())
  with check (auth.uid() = user_id and public.graffo_is_allowed());

-- Phone-side unauthenticated RPCs (strictly scoped by single-use token + 10-min TTL)
create or replace function public.graffo_check_capture_session(p_token text)
returns table (lesson_id text, status text, expires_at timestamptz)
language sql
security definer
stable
as $$
  select cs.lesson_id, cs.status, cs.expires_at
  from public.graffo_capture_sessions cs
  where cs.token = p_token
    and cs.expires_at > now()
  limit 1;
$$;

create or replace function public.graffo_submit_capture_session(p_token text, p_image_data_url text)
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

  update public.graffo_capture_sessions
  set status = 'uploaded',
      image_data_url = p_image_data_url
  where token = p_token
    and status = 'pending'
    and expires_at > now();

  get diagnostics updated_rows = row_count;
  return updated_rows = 1;
end;
$$;

grant execute on function public.graffo_check_capture_session(text) to anon, authenticated;
grant execute on function public.graffo_submit_capture_session(text, text) to anon, authenticated;

-- Enable Realtime on graffo_capture_sessions so Desktop receives phone photos immediately
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'graffo_capture_sessions'
  ) then
    alter publication supabase_realtime add table public.graffo_capture_sessions;
  end if;
end $$;

-- 5. Daily Gemini Vision API usage quota (written by server via service role)
create table if not exists public.graffo_ai_usage_daily (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null default current_date,
  count integer not null default 0,
  primary key (user_id, usage_date)
);

alter table public.graffo_ai_usage_daily enable row level security;

drop policy if exists "Graffo users can view own daily AI quota" on public.graffo_ai_usage_daily;
create policy "Graffo users can view own daily AI quota"
  on public.graffo_ai_usage_daily
  for select
  using (auth.uid() = user_id and public.graffo_is_allowed());

-- 6. Storage bucket for Graffo sketchbook images
insert into storage.buckets (id, name, public)
values ('graffo-sketchbook', 'graffo-sketchbook', false)
on conflict (id) do nothing;

drop policy if exists "Graffo allowed users access own sketchbook folder" on storage.objects;
create policy "Graffo allowed users access own sketchbook folder"
  on storage.objects
  for all
  using (
    bucket_id = 'graffo-sketchbook'
    and public.graffo_is_allowed()
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'graffo-sketchbook'
    and public.graffo_is_allowed()
    and (storage.foldername(name))[1] = auth.uid()::text
  );
