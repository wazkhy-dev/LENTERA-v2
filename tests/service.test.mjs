import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { loadApp } from './load.mjs';

let app, svc, ai, img, user;
before(async () => {
  app = await loadApp();
  svc = await app.load('/src/services/lenteraService.js');
  ai = await app.load('/src/services/aiTutorEngine.js');
  img = await app.load('/src/utils/image.js');
  user = (await svc.signUpAccount({ name: 'Uji', email: 'uji@x.id', password: 'rahasia1' })).profile;
});
after(() => app.close());

const state = () => svc.fetchBootstrapSession();

test('menyelesaikan tugas dua kali hanya memberi XP sekali', async () => {
  const task = await svc.createTaskRecord(user.id, { title: 'A' });
  await svc.completeTaskRecord(user.id, task.id);
  await svc.completeTaskRecord(user.id, task.id);
  const d = await state();
  assert.equal(d.sessions.length, 1);
  assert.equal(d.profile.xpPoints, 35);
  assert.equal(d.profile.streakDays, 1);
});

test('ringkasan mingguan hanya menghitung 7 hari terakhir', () => {
  const s = svc.computeHomeSummary([], [{ day_label: 'Sen', iso_date: '2025-01-06', duration_minutes: 300 }], []);
  assert.equal(s.totalMinutes, 0);
});

test('jam selesai harus setelah jam mulai', async () => {
  await assert.rejects(svc.createScheduleRecord(user.id, { title: 'x', startTime: '20:00', endTime: '08:00' }), /setelah jam mulai/);
});

test('nama kosong tidak diisi nama orang lain', () => {
  assert.notEqual(svc.normalizeProfile({ name: '' }).name, 'Rezqa');
  assert.equal(svc.normalizeProfile(null).name, 'Pelajar');
});

test('deteksi mata pelajaran memakai kata utuh', () => {
  assert.notEqual(ai.inferSubjectFromText('Selesaikan persamaan 2x+3=7'), 'Biologi');
});

test('sesi fokus: jeda, lanjut, selesai; durasi di bawah 1 menit tidak dicatat', async () => {
  const before = (await state()).sessions.length;
  let f = await svc.focusStartRecord(user.id, 1500);
  assert.equal((await svc.focusStartRecord(user.id, 600)).id, f.id, 'hanya satu sesi aktif');
  f = await svc.focusTransitionRecord(user.id, f.id, 'pause');
  await assert.rejects(svc.focusTransitionRecord(user.id, f.id, 'pause'));
  await svc.focusTransitionRecord(user.id, f.id, 'resume');
  await svc.focusTransitionRecord(user.id, f.id, 'complete');
  assert.equal((await state()).sessions.length, before);
});

test('sesi fokus tetap benar setelah muat ulang', async () => {
  const f = await svc.focusStartRecord(user.id, 1500);
  const restored = (await state()).focus;
  assert.equal(restored.id, f.id);
  assert.ok(Number.isFinite(restored.elapsedSeconds));
  await svc.focusTransitionRecord(user.id, f.id, 'interrupt');
  assert.equal((await state()).focus, null);
});

test('sesi fokus 5 menit tercatat', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const f = await svc.focusStartRecord(user.id, 1500);
  t.mock.timers.tick(5 * 60000);
  await svc.focusTransitionRecord(user.id, f.id, 'complete');
  const s = (await state()).sessions.find((x) => x.source === 'focus');
  assert.equal(s.duration_minutes, 5);
});

test('notifikasi tersimpan dan bisa ditandai dibaca', async () => {
  assert.ok((await state()).notifications.some((n) => n.unread));
  await svc.markNotificationsReadRecord(user.id);
  assert.ok((await state()).notifications.every((n) => !n.unread));
});

test('pengaturan notifikasi tersimpan', async () => {
  await svc.saveSettingsRecord(user.id, { deadline: false, daily: true, weekly: false });
  assert.deepEqual((await state()).settings, { deadline: false, daily: true, weekly: false });
});

test('poin AI habis memblokir pesan', async () => {
  const send = () => svc.sendChatRecord(user.id, { conversationId: 'c1', text: 'halo' });
  for (let i = 0; i < 40; i++) await send();
  await assert.rejects(send(), /Poin belajarmu habis/);
});

test('batas upload foto 15 MB', async () => {
  assert.equal(img.MAX_IMAGE_BYTES, 15 * 1024 * 1024);
  const tooBig = { size: 15 * 1024 * 1024 + 1, arrayBuffer: async () => new ArrayBuffer(0) };
  await assert.rejects(img.readImageFile(tooBig), /maksimal 15 MB/);
  const jpg = new Uint8Array(14 * 1024 * 1024);
  jpg.set([0xff, 0xd8, 0xff]);
  const ok = { size: jpg.length, arrayBuffer: async () => jpg.buffer };
  assert.match(await img.readImageFile(ok), /^data:image\/jpeg;base64,/);
});

test('jenis gambar dikenali dari isi file', () => {
  assert.equal(img.sniffImageType(new Uint8Array([0xff, 0xd8, 0xff, 0])), 'image/jpeg');
  assert.equal(img.sniffImageType(new Uint8Array([60, 115, 118, 103])), null);
});
