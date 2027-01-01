// Menjalankan schema.sql + migrasi 002 di Postgres tertanam (PGlite) dengan tiruan auth/storage Supabase.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const read = (p) => readFileSync(new URL(`../supabase/${p}`, import.meta.url), 'utf8');
const A = '11111111-1111-1111-1111-111111111111';
const B = '22222222-2222-2222-2222-222222222222';
const TASK_B = 'aaaaaaaa-0000-0000-0000-00000000000b';
const CONV_B = 'cccccccc-0000-0000-0000-00000000000b';
const db = new PGlite();

const admin = async (sql) => { await db.exec('reset role'); return db.query(sql); };
const as = async (uid, sql) => {
  await db.exec(`set role authenticated; set app.uid='${uid}';`);
  try { return await db.query(sql); } finally { await db.exec('reset role'); }
};

before(async () => {
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth;
    create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true),'')::uuid $$;
    create schema storage;
    create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects(id serial, bucket_id text, name text);
    alter table storage.objects enable row level security;
    create function storage.foldername(n text) returns text[] language sql immutable as $$ select (string_to_array(n,'/'))[1:array_length(string_to_array(n,'/'),1)-1] $$;
    grant usage on schema public, auth, storage to anon, authenticated, service_role;
    grant all on storage.objects to authenticated; grant usage on sequence storage.objects_id_seq to authenticated;
    alter default privileges revoke execute on functions from public;
  `);
  await db.exec(read('schema.sql').replace(/create extension[^;]+;/g, ''));
  // Data lama sebelum migrasi, termasuk baris yang melanggar aturan baru
  await db.exec(`
    insert into auth.users(id,email) values('${A}','a@x.id'),('${B}','b@x.id');
    insert into profiles(id,email) values('${A}','a@x.id'),('${B}','b@x.id') on conflict (id) do nothing;
    insert into tasks(id,user_id,title) values('${TASK_B}','${B}','tugas B');
    insert into ai_conversations(id,user_id) values('${CONV_B}','${B}');
    insert into learning_sessions(user_id,topic,duration_minutes,score) values('${B}','lama',-1,90);
  `);
  await db.exec(read('migrations/002_secure_backend.sql'));
  await db.exec(read('migrations/002_secure_backend.sql'));
  await db.exec(read('migrations/003_api_grants.sql'));
  await db.exec(read('migrations/003_api_grants.sql'));
  await db.exec(read('migrations/004_device_push_notifications.sql'));
  await db.exec(read('migrations/004_device_push_notifications.sql'));
  await db.exec(read('migrations/005_upload_limit_15mb.sql'));
});

test('migrasi dua kali aman dan data lama tetap ada', async () => {
  assert.equal((await admin(`select * from learning_sessions where topic='lama'`)).rows.length, 1);
  assert.equal((await admin(`select * from tasks`)).rows.length, 1);
});

test('pengguna tidak bisa mengubah poin, XP, atau streak', async () => {
  for (const col of ['ai_points', 'xp_points', 'streak_days']) {
    await assert.rejects(as(A, `update profiles set ${col}=999999 where id='${A}'`), /permission denied/);
  }
  await as(A, `update profiles set name='Baru' where id='${A}'`);
});

test('pengguna tidak bisa membaca atau menulis data orang lain', async () => {
  assert.equal((await as(A, `select * from tasks where user_id='${B}'`)).rows.length, 0);
  await assert.rejects(as(A, `insert into ai_messages(conversation_id,user_id,role,content) values('${CONV_B}','${A}','ai','x')`), /permission denied/);
  await assert.rejects(as(A, `insert into ai_conversations(user_id,task_id) values('${A}','${TASK_B}')`), /row-level security/);
  await assert.rejects(as(A, `insert into learning_sessions(user_id,topic) values('${A}','x')`), /permission denied/);
  await assert.rejects(as(A, `select complete_task('${TASK_B}')`), /tidak ditemukan/);
});

test('fungsi poin dan pengingat global tidak bisa dipanggil browser', async () => {
  await assert.rejects(as(A, `select reserve_ai_points('${A}','x',0)`), /permission denied/);
  await assert.rejects(as(A, `select refund_ai_points('${A}','x')`), /permission denied/);
  await assert.rejects(as(A, `select generate_reminders()`), /permission denied/);
});

test('selesaikan tugas: XP dan sesi hanya sekali', async () => {
  const id = (await as(A, `insert into tasks(user_id,title) values('${A}','t') returning id`)).rows[0].id;
  await as(A, `select complete_task('${id}', 80)`);
  await as(A, `select complete_task('${id}', 80)`);
  const p = (await admin(`select xp_points, streak_days from profiles where id='${A}'`)).rows[0];
  assert.deepEqual(p, { xp_points: 35, streak_days: 1 });
  assert.equal((await as(A, `select * from learning_sessions`)).rows.length, 1);
  assert.equal((await as(A, `select * from notifications where type in ('task_created','task_done')`)).rows.length, 2);
});

test('poin AI: potong, tolak duplikat, kembalikan, batas laju, habis', async () => {
  const left = async (q) => Object.values((await admin(q)).rows[0])[0];
  assert.equal(await left(`select reserve_ai_points('${A}','r1',5)`), 195);
  await assert.rejects(admin(`select reserve_ai_points('${A}','r1',5)`), /DUPLICATE_REQUEST/);
  await admin(`select refund_ai_points('${A}','r1')`);
  await admin(`select refund_ai_points('${A}','r1')`);
  assert.equal(await left(`select ai_points from profiles where id='${A}'`), 200);
  for (let i = 0; i < 10; i++) await admin(`select reserve_ai_points('${A}','l${i}',1)`);
  await assert.rejects(admin(`select reserve_ai_points('${A}','l10',1)`), /RATE_LIMITED/);
  await admin(`update profiles set ai_points=0 where id='${B}'`);
  await assert.rejects(admin(`select reserve_ai_points('${B}','n',5)`), /NO_POINTS/);
});

test('mode fokus: satu sesi aktif, transisi tervalidasi, durasi dihitung server', async () => {
  const start = async () => (await as(A, `select focus_start(1500) as f`)).rows[0].f;
  const f = await start();
  assert.equal((await start()).id, f.id);
  await assert.rejects(as(B, `select focus_transition('${f.id}','pause')`), /tidak ditemukan/);
  await admin(`update focus_sessions set last_resumed_at = now() - interval '5 minutes' where id='${f.id}'`);
  await as(A, `select focus_transition('${f.id}','complete')`);
  await assert.rejects(as(A, `select focus_transition('${f.id}','resume')`), /tidak valid/);
  assert.equal((await as(A, `select duration_minutes from learning_sessions where source='focus'`)).rows[0].duration_minutes, 5);
});

test('jadwal tidak valid ditolak; pengingat tidak dobel', async () => {
  await assert.rejects(as(A, `insert into schedules(user_id,title,start_time,end_time) values('${A}','x','20:00','08:00')`), /chk_schedule_time/);
  await as(A, `select sync_my_reminders()`);
  await as(A, `select sync_my_reminders()`);
  const dup = await admin(`select dedupe_key from notifications group by user_id, dedupe_key having count(*) > 1`);
  assert.equal(dup.rows.length, 0);
});

test('foto hanya bisa diakses pemiliknya', async () => {
  await as(A, `insert into storage.objects(bucket_id,name) values('task-images','${A}/a.jpg')`);
  await assert.rejects(as(A, `insert into storage.objects(bucket_id,name) values('task-images','${B}/a.jpg')`), /row-level security/);
  assert.equal((await as(B, `select * from storage.objects`)).rows.length, 0);
  const bucket = (await admin(`select public, file_size_limit from storage.buckets where id='task-images'`)).rows[0];
  assert.equal(bucket.public, false);
  assert.equal(Number(bucket.file_size_limit), 15 * 1024 * 1024);
});

test('semua akses yang dipakai aplikasi dan fungsi AI diizinkan tanpa izin bawaan', async () => {
  for (const t of ['profiles', 'tasks', 'schedules', 'learning_sessions', 'ai_conversations', 'ai_messages',
    'focus_sessions', 'notifications', 'user_settings', 'task_analyses']) {
    await as(A, `select * from ${t}`);
  }
  await as(A, `insert into schedules(user_id,title,start_time,end_time) values('${A}','j','08:00','09:00')`);
  await as(A, `insert into ai_conversations(user_id) values('${A}')`);
  await as(A, `insert into user_settings(user_id) values('${A}') on conflict (user_id) do update set notif_daily = true`);
  await as(A, `select set_timezone('Asia/Jakarta')`);
  await as(A, `select focus_current()`);
  await admin(`delete from ai_usage`); // lepaskan batas laju dari tes sebelumnya
  await db.exec('set role service_role');
  try {
    await db.query(`select * from ai_usage`);
    await db.query(`insert into ai_messages(conversation_id,user_id,role,content) values('${CONV_B}','${B}','ai','x')`);
    await db.query(`select reserve_ai_points('${A}','svc',1)`);
    await db.query(`select refund_ai_points('${A}','svc')`);
  } finally { await db.exec('reset role'); }
});

test('push_subscriptions: RLS membatasi akses hanya pada pemilik perangkat', async () => {
  await as(
    A,
    `insert into push_subscriptions(user_id, endpoint, p256dh, auth)
     values('${A}', 'https://fcm.googleapis.com/fcm/send/dev1', 'p256dh_valid_key_123456', 'auth_key_1234')`
  );
  assert.equal((await as(A, `select * from push_subscriptions`)).rows.length, 1);
  assert.equal((await as(B, `select * from push_subscriptions`)).rows.length, 0);
  await assert.rejects(
    as(
      B,
      `insert into push_subscriptions(user_id, endpoint, p256dh, auth)
       values('${A}', 'https://fcm.googleapis.com/fcm/send/dev2', 'p256dh_valid_key_123456', 'auth_key_1234')`
    ),
    /row-level security/
  );
  await assert.rejects(
    as(
      A,
      `update push_subscriptions set user_id='${B}' where user_id='${A}'`
    ),
    /row-level security/
  );
});
