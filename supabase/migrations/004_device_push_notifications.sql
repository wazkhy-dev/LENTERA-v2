-- ============================================================================
-- LENTERA 004: Langganan Web Push Perangkat (PWA / Browser Device Notifications)
-- Jalankan SETELAH 002_secure_backend.sql dan 003_api_grants.sql. Aman diulang.
-- ============================================================================
begin;

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null check (endpoint ~ '^https?://'),
  p256dh text not null check (length(p256dh) between 16 and 256),
  auth text not null check (length(auth) between 8 and 128),
  user_agent text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, endpoint)
);

create index if not exists idx_push_subscriptions_user
  on public.push_subscriptions(user_id);

alter table public.push_subscriptions enable row level security;

revoke all on public.push_subscriptions from anon, authenticated;
grant select, insert, update, delete on public.push_subscriptions to authenticated, service_role;

drop policy if exists "own push subscriptions select" on public.push_subscriptions;
create policy "own push subscriptions select"
  on public.push_subscriptions for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "own push subscriptions insert" on public.push_subscriptions;
create policy "own push subscriptions insert"
  on public.push_subscriptions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "own push subscriptions update" on public.push_subscriptions;
create policy "own push subscriptions update"
  on public.push_subscriptions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "own push subscriptions delete" on public.push_subscriptions;
create policy "own push subscriptions delete"
  on public.push_subscriptions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

commit;

-- Aktifkan Supabase Realtime pada tabel notifications (opsional, otomatis dilewati jika publikasi tidak tersedia)
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications'
    ) then
      alter publication supabase_realtime add table public.notifications;
    end if;
  end if;
exception when others then
  raise notice 'supabase_realtime dilewati: %', sqlerrm;
end $$;
