-- Izin eksplisit untuk Data API. Proyek Supabase baru tidak lagi memberi izin tabel secara otomatis.
-- Aman dijalankan berulang, tidak mengubah data. Baris yang boleh diakses tetap dibatasi RLS.
grant usage on schema public to authenticated, service_role;

grant select on public.profiles, public.learning_sessions, public.ai_messages to authenticated;
grant select, insert, update, delete on public.tasks, public.schedules, public.ai_conversations to authenticated;

-- Fungsi AI di server
grant select, insert, update, delete on
  public.profiles, public.tasks, public.schedules, public.learning_sessions, public.ai_conversations,
  public.ai_messages, public.focus_sessions, public.notifications, public.user_settings,
  public.task_analyses, public.ai_usage
to service_role;
