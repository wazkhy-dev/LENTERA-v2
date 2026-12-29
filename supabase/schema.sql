-- ============================================================================
-- LENTERA SUPABASE SCHEMA + ROW-LEVEL SECURITY (RLS) + CLEAN PROFILE TRIGGER
-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. PROFILES TABLE (1-to-1 dengan auth.users, mulai bersih dari 0)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Pelajar',
  username text unique,
  email text not null,
  level text not null default 'SMA / SMK',
  kelas text not null default 'Kelas 11',
  subjects text not null default 'Matematika, Fisika, Biologi',
  study_time text not null default 'Sore (16.00-18.00)',
  ai_style text not null default 'Bertahap (Sokratik)',
  streak_days integer not null default 0,
  xp_points integer not null default 0,
  daily_target_minutes integer not null default 45,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. TASKS TABLE (My Tasks / Tugas Saya)
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  subject text not null default 'Matematika',
  subject_color text not null default 'orange',
  status_tab text not null default 'pending' check (status_tab in ('pending', 'in_progress', 'done', 'archived')),
  status_label text not null default 'Belum Dimulai',
  mastery_badge text,
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  uploaded_label text not null default 'Baru saja',
  cta_label text not null default 'Mulai Belajar',
  target_screen text not null default 'guided',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tasks_user_id on public.tasks(user_id);

-- 3. SCHEDULES TABLE (Jadwal Beranda & Kalender Belajar berbasis tanggal nyata)
create table if not exists public.schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  iso_date date not null default current_date,
  date_label text not null default '',
  title text not null,
  time_label text not null default '19.00 - 20.00',
  subtitle text not null default '',
  category text not null default 'Tugas',
  repeat_cycle text not null default 'Sekali',
  subject text not null default 'Matematika',
  color text not null default 'orange',
  target_screen text not null default 'guided',
  created_at timestamptz not null default now()
);

create index if not exists idx_schedules_user_date on public.schedules(user_id, iso_date);

-- 4. LEARNING SESSIONS TABLE (Disimpan terpisah agar statistik utuh walau tugas dihapus)
create table if not exists public.learning_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  iso_date date not null default current_date,
  day_label text not null default 'Sen',
  subject text not null default 'Matematika',
  topic text not null,
  duration_minutes integer not null default 25,
  score integer not null default 90,
  created_at timestamptz not null default now()
);

create index if not exists idx_learning_sessions_user_id on public.learning_sessions(user_id);

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS) POLICIES (Best Practice: TO authenticated + select auth.uid())
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.schedules enable row level security;
alter table public.learning_sessions enable row level security;

-- Profiles policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Tasks policies
drop policy if exists "Users can view own tasks" on public.tasks;
create policy "Users can view own tasks"
  on public.tasks for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own tasks" on public.tasks;
create policy "Users can insert own tasks"
  on public.tasks for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own tasks" on public.tasks;
create policy "Users can update own tasks"
  on public.tasks for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own tasks" on public.tasks;
create policy "Users can delete own tasks"
  on public.tasks for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Schedules policies
drop policy if exists "Users can manage own schedules" on public.schedules;
create policy "Users can manage own schedules"
  on public.schedules for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Learning sessions policies
drop policy if exists "Users can manage own learning sessions" on public.learning_sessions;
create policy "Users can manage own learning sessions"
  on public.learning_sessions for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ============================================================================
-- TRIGGER: OTOMATIS BUAT PROFIL BERSIH SAAT USER BARU REGISTER (TANPA DATA PALSU)
-- ============================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_username text;
begin
  v_name := coalesce(
    new.raw_user_meta_data ->> 'name',
    new.raw_user_meta_data ->> 'full_name',
    split_part(new.email, '@', 1)
  );
  v_username := lower(coalesce(
    new.raw_user_meta_data ->> 'username',
    regexp_replace(split_part(new.email, '@', 1), '[^a-zA-Z0-9_]', '', 'g')
  )) || '_' || substr(replace(new.id::text, '-', ''), 1, 4);

  insert into public.profiles (id, name, username, email, streak_days, xp_points)
  values (new.id, v_name, v_username, new.email, 0, 0)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
