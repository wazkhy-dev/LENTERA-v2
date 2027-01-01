-- ============================================================================
-- LENTERA 005: Naikkan batas upload foto bucket `task-images` menjadi 15 MB.
-- Untuk database yang sudah menjalankan 002 dengan batas lama 5 MB. Aman diulang.
-- ============================================================================
do $$ begin
  if to_regclass('storage.buckets') is not null then
    update storage.buckets
       set file_size_limit = 15728640 -- 15 * 1024 * 1024
     where id = 'task-images';
  end if;
end $$;
