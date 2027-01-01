-- ============================================================================
-- LENTERA 002: keamanan, integritas data, Mode Fokus, Notifikasi, Analisis, AI
-- Jalankan SETELAH supabase/schema.sql. Aman dijalankan ulang.
-- Tidak menghapus data. Batasan baru dibuat NOT VALID agar data lama tidak ditolak.
-- ============================================================================
begin;

-- ---------- Kolom tambahan ----------
alter table public.profiles add column if not exists last_active_date date;

alter table public.learning_sessions add column if not exists task_id uuid references public.tasks(id) on delete set null;
alter table public.learning_sessions add column if not exists source text not null default 'task';
alter table public.learning_sessions alter column score drop not null;
alter table public.learning_sessions alter column score drop default;
alter table public.learning_sessions alter column duration_minutes set default 0;
create unique index if not exists uq_learning_sessions_task on public.learning_sessions(task_id) where task_id is not null and source = 'task';
create index if not exists idx_learning_sessions_user_date on public.learning_sessions(user_id, iso_date);

alter table public.learning_sessions drop constraint if exists chk_session_values;
alter table public.learning_sessions add constraint chk_session_values
  check (duration_minutes between 0 and 1440 and (score is null or score between 0 and 100)) not valid;

alter table public.schedules drop constraint if exists chk_schedule_time;
alter table public.schedules add constraint chk_schedule_time
  check (start_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' and end_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' and end_time > start_time) not valid;

-- ---------- Tabel baru ----------
create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  subject text not null default 'Umum',
  topic text not null default 'Sesi Fokus',
  planned_seconds integer not null check (planned_seconds between 60 and 14400),
  accumulated_seconds integer not null default 0 check (accumulated_seconds >= 0),
  status text not null default 'running' check (status in ('running','paused','completed','interrupted')),
  started_at timestamptz not null default now(),
  last_resumed_at timestamptz,
  ended_at timestamptz
);
create unique index if not exists uq_focus_one_active on public.focus_sessions(user_id) where status in ('running','paused');
create index if not exists idx_focus_user on public.focus_sessions(user_id, started_at desc);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null default '',
  target text not null default 'tasks',
  dedupe_key text not null,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, dedupe_key)
);
create index if not exists idx_notifications_user on public.notifications(user_id, created_at desc);

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  notif_deadline boolean not null default true,
  notif_daily boolean not null default true,
  notif_weekly boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.task_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid not null references public.tasks(id) on delete cascade,
  status text not null default 'processing' check (status in ('processing','done','failed')),
  result jsonb,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists uq_analysis_processing on public.task_analyses(task_id) where status = 'processing';
create index if not exists idx_analysis_user_task on public.task_analyses(user_id, task_id, created_at desc);

create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id text not null,
  cost integer not null,
  created_at timestamptz not null default now(),
  primary key (user_id, request_id)
);
create index if not exists idx_ai_usage_recent on public.ai_usage(user_id, created_at desc);

-- ---------- Hak akses ----------
alter table public.focus_sessions enable row level security;
alter table public.notifications enable row level security;
alter table public.user_settings enable row level security;
alter table public.task_analyses enable row level security;
alter table public.ai_usage enable row level security;

-- Profil: poin, XP, dan streak tidak bisa diubah dari browser
revoke insert, update, delete on public.profiles from anon, authenticated;
grant insert (id, name, username, email) on public.profiles to authenticated;
grant update (name, level, kelas, subjects, study_time, ai_style, daily_target_minutes, updated_at) on public.profiles to authenticated;

-- Sesi belajar, fokus, pesan AI, analisis: hanya ditulis oleh fungsi server
revoke insert, update, delete on public.learning_sessions, public.focus_sessions, public.task_analyses, public.ai_messages from anon, authenticated;
grant delete on public.ai_messages to authenticated;
revoke all on public.ai_usage from anon, authenticated;
revoke all on public.notifications from anon, authenticated;
grant select, delete on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;
revoke all on public.user_settings, public.focus_sessions, public.task_analyses from anon;
grant select, insert, update on public.user_settings to authenticated;
grant select on public.focus_sessions, public.task_analyses to authenticated;

drop policy if exists "own focus" on public.focus_sessions;
create policy "own focus" on public.focus_sessions for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "own notifications" on public.notifications;
create policy "own notifications" on public.notifications for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "own settings" on public.user_settings;
create policy "own settings" on public.user_settings for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "own analyses" on public.task_analyses;
create policy "own analyses" on public.task_analyses for select to authenticated using ((select auth.uid()) = user_id);

-- Percakapan hanya boleh menautkan tugas milik sendiri
drop policy if exists "Users can insert own ai conversations" on public.ai_conversations;
create policy "Users can insert own ai conversations" on public.ai_conversations for insert to authenticated
  with check ((select auth.uid()) = user_id and (task_id is null or exists
    (select 1 from public.tasks t where t.id = task_id and t.user_id = (select auth.uid()))));
drop policy if exists "Users can update own ai conversations" on public.ai_conversations;
create policy "Users can update own ai conversations" on public.ai_conversations for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id and (task_id is null or exists
    (select 1 from public.tasks t where t.id = task_id and t.user_id = (select auth.uid()))));

-- ---------- Waktu dan streak ----------
create or replace function public.safe_tz(p_tz text) returns text language sql stable as $$
  select coalesce((select name from pg_timezone_names where name = p_tz limit 1), 'Asia/Jakarta')
$$;

alter table public.profiles add column if not exists timezone text not null default 'Asia/Jakarta';

create or replace function public.touch_activity(p_user uuid, p_date date) returns void
language sql security definer set search_path = public as $$
  update profiles set
    streak_days = case when last_active_date = p_date then streak_days
                       when last_active_date = p_date - 1 then streak_days + 1 else 1 end,
    last_active_date = p_date, updated_at = now()
  where id = p_user and (last_active_date is null or last_active_date <= p_date)
$$;

create or replace function public.day_label(p_date date) returns text language sql immutable as $$
  select (array['Sen','Sel','Rab','Kam','Jum','Sab','Min'])[extract(isodow from p_date)::int]
$$;

create or replace function public.set_timezone(p_tz text) returns void
language sql security definer set search_path = public as $$
  update profiles set timezone = safe_tz(p_tz) where id = auth.uid()
$$;

-- ---------- Menyelesaikan tugas (satu transaksi, XP hanya sekali) ----------
create or replace function public.complete_task(p_task_id uuid, p_score int default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_task tasks; v_session learning_sessions; v_today date; v_prof profiles;
        v_score int := case when p_score between 0 and 100 then p_score end;
begin
  select * into v_task from tasks where id = p_task_id and user_id = v_uid for update;
  if not found then raise exception 'Tugas tidak ditemukan.'; end if;
  select (now() at time zone safe_tz(timezone))::date into v_today from profiles where id = v_uid;

  update tasks set status_tab='done', status_label='Tugas Selesai', progress=100, cta_label='Lihat Ringkasan',
    target_screen='summary', updated_at=now(),
    mastery_badge = case when v_score is null then mastery_badge when v_score >= 75 then 'Sudah Dikuasai' else 'Perlu Latihan Lagi' end
  where id = p_task_id returning * into v_task;

  insert into learning_sessions(user_id, task_id, source, iso_date, day_label, subject, topic, duration_minutes, score)
  values (v_uid, p_task_id, 'task', v_today, day_label(v_today), v_task.subject, v_task.title, 0, v_score)
  on conflict (task_id) where task_id is not null and source = 'task' do nothing
  returning * into v_session;

  if v_session.id is not null then
    update profiles set xp_points = xp_points + 35 where id = v_uid;
    perform touch_activity(v_uid, v_today);
    insert into notifications(user_id, type, title, body, target, dedupe_key)
    values (v_uid, 'task_done', 'Tugas selesai!', v_task.title || ' • +35 XP', 'progress', 'done:' || p_task_id)
    on conflict (user_id, dedupe_key) do nothing;
  end if;
  select * into v_prof from profiles where id = v_uid;
  return jsonb_build_object('task', to_jsonb(v_task),
    'session', case when v_session.id is null then null else to_jsonb(v_session) end,
    'profile', to_jsonb(v_prof));
end $$;

-- ---------- Mode Fokus ----------
create or replace function public.focus_elapsed(s public.focus_sessions) returns int language sql stable as $$
  select least(s.planned_seconds, s.accumulated_seconds +
    case when s.status = 'running' then floor(extract(epoch from now() - s.last_resumed_at))::int else 0 end)
$$;
create or replace function public.focus_json(s public.focus_sessions) returns jsonb language sql stable as $$
  select to_jsonb(s) || jsonb_build_object('elapsed_seconds', public.focus_elapsed(s))
$$;

create or replace function public.focus_current() returns jsonb
language sql security definer set search_path = public as $$
  select focus_json(f) from focus_sessions f where f.user_id = auth.uid() and f.status in ('running','paused')
$$;

create or replace function public.focus_start(p_planned_seconds int, p_task_id uuid default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v focus_sessions; v_task tasks;
begin
  if v_uid is null then raise exception 'Harus masuk terlebih dahulu.'; end if;
  select * into v from focus_sessions where user_id = v_uid and status in ('running','paused');
  if found then return focus_json(v); end if;
  if p_task_id is not null then
    select * into v_task from tasks where id = p_task_id and user_id = v_uid;
    if not found then raise exception 'Tugas tidak ditemukan.'; end if;
  end if;
  insert into focus_sessions(user_id, task_id, subject, topic, planned_seconds, last_resumed_at)
  values (v_uid, p_task_id, coalesce(v_task.subject,'Umum'), coalesce(v_task.title,'Sesi Fokus'),
          greatest(60, least(14400, coalesce(p_planned_seconds, 1500))), now())
  on conflict (user_id) where status in ('running','paused') do nothing
  returning * into v;
  if v.id is null then select * into v from focus_sessions where user_id = v_uid and status in ('running','paused'); end if;
  return focus_json(v);
end $$;

create or replace function public.focus_transition(p_id uuid, p_action text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v focus_sessions; v_elapsed int; v_today date;
begin
  select * into v from focus_sessions where id = p_id and user_id = v_uid for update;
  if not found then raise exception 'Sesi fokus tidak ditemukan.'; end if;
  v_elapsed := focus_elapsed(v);
  if p_action = 'pause' and v.status = 'running' then
    update focus_sessions set status='paused', accumulated_seconds=v_elapsed, last_resumed_at=null where id=p_id returning * into v;
  elsif p_action = 'resume' and v.status = 'paused' then
    update focus_sessions set status='running', last_resumed_at=now() where id=p_id returning * into v;
  elsif p_action in ('complete','interrupt') and v.status in ('running','paused') then
    update focus_sessions set status = case p_action when 'complete' then 'completed' else 'interrupted' end,
      accumulated_seconds=v_elapsed, last_resumed_at=null, ended_at=now() where id=p_id returning * into v;
    if v_elapsed >= 60 then
      select (now() at time zone safe_tz(timezone))::date into v_today from profiles where id = v_uid;
      insert into learning_sessions(user_id, task_id, source, iso_date, day_label, subject, topic, duration_minutes)
      values (v_uid, v.task_id, 'focus', v_today, day_label(v_today), v.subject, v.topic, v_elapsed / 60);
      perform touch_activity(v_uid, v_today);
    end if;
  else
    raise exception 'Perubahan status sesi fokus tidak valid.';
  end if;
  return focus_json(v);
end $$;

-- ---------- Notifikasi ----------
create or replace function public.notify_on_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'tasks' then
    insert into notifications(user_id, type, title, body, target, dedupe_key)
    values (new.user_id, 'task_created', 'Tugas baru ditambahkan', new.title || ' (' || new.subject || ')', 'tasks', 'task:' || new.id)
    on conflict (user_id, dedupe_key) do nothing;
  else
    insert into notifications(user_id, type, title, body, target, dedupe_key)
    values (new.user_id, 'schedule_created', 'Pengingat belajar dijadwalkan',
            new.title || ' • ' || to_char(new.iso_date,'DD-MM-YYYY') || ' ' || new.start_time, 'calendar', 'schedule:' || new.id)
    on conflict (user_id, dedupe_key) do nothing;
  end if;
  return new;
end $$;
drop trigger if exists trg_notify_task on public.tasks;
create trigger trg_notify_task after insert on public.tasks for each row execute function public.notify_on_insert();
drop trigger if exists trg_notify_schedule on public.schedules;
create trigger trg_notify_schedule after insert on public.schedules for each row execute function public.notify_on_insert();

create or replace function public.generate_reminders(p_user uuid default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  -- Pengingat 30 menit sebelum jadwal (termasuk pengulangan Harian/Mingguan)
  insert into notifications(user_id, type, title, body, target, dedupe_key)
  select s.user_id, 'reminder', 'Jadwal segera dimulai', s.title || ' pukul ' || s.start_time, 'calendar',
         'remind:' || s.id || ':' || d.day
  from schedules s
  join profiles p on p.id = s.user_id
  left join user_settings u on u.user_id = s.user_id
  cross join lateral (select (now() at time zone safe_tz(p.timezone)) as local_now) n
  cross join lateral (values (n.local_now::date), (n.local_now::date + 1)) d(day)
  where (p_user is null or s.user_id = p_user)
    and s.remind_before and coalesce(u.notif_deadline, true)
    and s.start_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
    and ((s.repeat_cycle = 'Harian' and d.day >= s.iso_date)
      or (s.repeat_cycle = 'Mingguan' and d.day >= s.iso_date and extract(isodow from d.day) = extract(isodow from s.iso_date))
      or (s.repeat_cycle not in ('Harian','Mingguan') and d.day = s.iso_date and not s.is_completed))
    and (d.day + s.start_time::time) - n.local_now between interval '0' and interval '30 minutes'
  on conflict (user_id, dedupe_key) do nothing;

  -- Ajakan belajar harian mulai 16.00, bila belum ada aktivitas hari itu
  insert into notifications(user_id, type, title, body, target, dedupe_key)
  select p.id, 'daily', 'Waktunya belajar', 'Luangkan ' || p.daily_target_minutes || ' menit untuk sesi fokus hari ini.', 'focus',
         'daily:' || n.local_now::date
  from profiles p
  left join user_settings u on u.user_id = p.id
  cross join lateral (select (now() at time zone safe_tz(p.timezone)) as local_now) n
  where (p_user is null or p.id = p_user) and coalesce(u.notif_daily, true)
    and n.local_now::time >= time '16:00' and p.last_active_date is distinct from n.local_now::date
  on conflict (user_id, dedupe_key) do nothing;

  -- Ringkasan mingguan setiap Minggu
  insert into notifications(user_id, type, title, body, target, dedupe_key)
  select p.id, 'weekly', 'Ringkasan minggu ini',
         coalesce(sum(l.duration_minutes), 0) || ' menit fokus, ' || count(l.id) || ' sesi tercatat.', 'progress',
         'weekly:' || n.local_now::date
  from profiles p
  left join user_settings u on u.user_id = p.id
  cross join lateral (select (now() at time zone safe_tz(p.timezone)) as local_now) n
  left join learning_sessions l on l.user_id = p.id and l.iso_date > n.local_now::date - 7
  where (p_user is null or p.id = p_user) and coalesce(u.notif_weekly, true) and extract(isodow from n.local_now) = 7
  group by p.id, n.local_now
  on conflict (user_id, dedupe_key) do nothing;
end $$;

create or replace function public.sync_my_reminders() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null then perform generate_reminders(auth.uid()); end if;
end $$;

-- ---------- Poin AI (hanya dipanggil Edge Function) ----------
create or replace function public.reserve_ai_points(p_user uuid, p_request text, p_cost int) returns int
language plpgsql security definer set search_path = public as $$
declare v_left int;
begin
  perform 1 from profiles where id = p_user for update;
  if exists (select 1 from ai_usage where user_id = p_user and request_id = p_request) then
    raise exception 'DUPLICATE_REQUEST';
  end if;
  if (select count(*) from ai_usage where user_id = p_user and created_at > now() - interval '1 minute') >= 10 then
    raise exception 'RATE_LIMITED';
  end if;
  update profiles set ai_points = ai_points - p_cost where id = p_user and ai_points >= p_cost returning ai_points into v_left;
  if v_left is null then raise exception 'NO_POINTS'; end if;
  insert into ai_usage(user_id, request_id, cost) values (p_user, p_request, p_cost);
  return v_left;
end $$;

create or replace function public.refund_ai_points(p_user uuid, p_request text) returns void
language sql security definer set search_path = public as $$
  with gone as (delete from ai_usage where user_id = p_user and request_id = p_request returning cost)
  update profiles set ai_points = ai_points + gone.cost from gone where id = p_user
$$;

revoke execute on function public.reserve_ai_points(uuid,text,int), public.refund_ai_points(uuid,text),
  public.generate_reminders(uuid), public.touch_activity(uuid,date), public.notify_on_insert() from public, anon, authenticated;
revoke execute on function public.complete_task(uuid,int), public.focus_start(int,uuid), public.focus_transition(uuid,text),
  public.focus_current(), public.sync_my_reminders(), public.set_timezone(text) from public, anon;
grant execute on function public.complete_task(uuid,int), public.focus_start(int,uuid), public.focus_transition(uuid,text),
  public.focus_current(), public.sync_my_reminders(), public.set_timezone(text) to authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.reserve_ai_points(uuid,text,int), public.refund_ai_points(uuid,text),
      public.generate_reminders(uuid) to service_role;
  end if;
end $$;

-- ---------- Penyimpanan foto privat ----------
do $$ begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('task-images', 'task-images', false, 15728640, array['image/jpeg','image/png','image/webp'])
    on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
    execute 'drop policy if exists "task images read own" on storage.objects';
    execute 'create policy "task images read own" on storage.objects for select to authenticated using (bucket_id = ''task-images'' and (storage.foldername(name))[1] = (select auth.uid())::text)';
    execute 'drop policy if exists "task images insert own" on storage.objects';
    execute 'create policy "task images insert own" on storage.objects for insert to authenticated with check (bucket_id = ''task-images'' and (storage.foldername(name))[1] = (select auth.uid())::text)';
    execute 'drop policy if exists "task images delete own" on storage.objects';
    execute 'create policy "task images delete own" on storage.objects for delete to authenticated using (bucket_id = ''task-images'' and (storage.foldername(name))[1] = (select auth.uid())::text)';
  end if;
end $$;

commit;

-- ---------- Penjadwal (opsional). Tanpa ini pengingat dibuat saat aplikasi terbuka. ----------
do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('lentera-reminders', '*/5 * * * *', 'select public.generate_reminders()');
exception when others then
  raise notice 'pg_cron tidak aktif: %', sqlerrm;
end $$;
