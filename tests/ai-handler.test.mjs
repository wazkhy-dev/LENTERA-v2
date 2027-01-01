import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleRequest, callModel, parseAnalysis, DEFAULT_BASE_URL, DEFAULT_MODEL } from '../supabase/functions/ai/handler.js';

console.error = () => {};
const envOf = (o) => (k) => o[k];
const ENV = { THIRTY_API_KEY: 'kunci-rahasia-uji', SUPABASE_URL: 'u', SUPABASE_ANON_KEY: 'a', SUPABASE_SERVICE_ROLE_KEY: 's' };
const okFetch = (content) => async () => new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 });

/** Tiruan Supabase sekecil yang dibutuhkan handler. */
function fakeSupabase({ user = 'u1', points = 200, tables = {} } = {}) {
  const log = { rpc: [], inserts: [], updates: [] };
  const query = (table) => {
    let result = tables[table] ?? null;
    const q = {
      select: () => q, eq: () => q, order: () => q, limit: () => q,
      insert: (rows) => {
        log.inserts.push({ table, rows });
        result = Array.isArray(rows) ? rows.map((r, i) => ({ id: `m${i}`, ...r })) : { id: 'an1', status: 'processing', ...rows };
        return q;
      },
      update: (v) => { log.updates.push({ table, v }); result = { id: 'an1', ...v }; return q; },
      maybeSingle: async () => ({ data: Array.isArray(result) ? result[0] ?? null : result }),
      single: async () => ({ data: result, error: null }),
      then: (res) => res({ data: result, error: null }),
    };
    return q;
  };
  const client = {
    auth: { getUser: async () => ({ data: { user: user ? { id: user } : null } }) },
    from: query,
    rpc: async (name, args) => {
      log.rpc.push([name, args]);
      if (name === 'reserve_ai_points') {
        return points >= args.p_cost ? { data: points - args.p_cost, error: null } : { data: null, error: { message: 'NO_POINTS' } };
      }
      return { data: null, error: null };
    },
    storage: { from: () => ({ download: async () => ({ data: new Blob([new Uint8Array([255, 216, 255])], { type: 'image/jpeg' }) }) }) },
  };
  return { createClient: () => client, log };
}

const call = async (body, sb, { fetchImpl = okFetch('Halo!'), env = ENV } = {}) => {
  const res = await handleRequest(
    new Request('http://x/ai', { method: 'POST', headers: { Authorization: 'Bearer t' }, body: JSON.stringify(body) }),
    { env: envOf(env), createClient: sb.createClient, fetchImpl },
  );
  return { status: res.status, json: await res.json() };
};
const CHAT = { action: 'chat', conversationId: 'c1', text: 'apa itu mitosis', requestId: 'r1' };
const withConv = (extra) => fakeSupabase({ tables: { ai_conversations: { id: 'c1' }, ai_messages: [] }, ...extra });

test('memanggil ThirtyStore dengan URL, model, dan token dari server', async () => {
  let seen;
  await callModel({
    env: envOf(ENV),
    fetchImpl: async (url, o) => { seen = { url, o }; return okFetch('ok')(); },
    messages: [{ role: 'user', content: 'x' }],
  });
  assert.equal(seen.url, `${DEFAULT_BASE_URL}/chat/completions`);
  assert.equal(DEFAULT_BASE_URL, 'https://api.thirtystore.com/v1');
  assert.equal(JSON.parse(seen.o.body).model, DEFAULT_MODEL);
  assert.equal(DEFAULT_MODEL, 'deepseek-v4.1-flash');
  assert.equal(seen.o.headers.Authorization, `Bearer ${ENV.THIRTY_API_KEY}`);
});

test('chat berhasil menyimpan dua pesan dan memotong 5 poin', async () => {
  const sb = withConv();
  const r = await call(CHAT, sb);
  assert.equal(r.status, 200);
  assert.equal(r.json.aiPoints, 195);
  assert.deepEqual(r.json.messages.map((m) => m.role), ['user', 'ai']);
});

test('foto dikirim ke model sebagai image_url', async () => {
  let body;
  await call({ ...CHAT, imagePath: 'u1/a.jpg' }, withConv(), { fetchImpl: async (u, o) => { body = JSON.parse(o.body); return okFetch('ok')(); } });
  assert.match(body.messages.at(-1).content[1].image_url.url, /^data:image\/jpeg;base64,/);
});

test('foto milik pengguna lain ditolak tanpa memotong poin', async () => {
  const sb = withConv();
  const r = await call({ ...CHAT, imagePath: 'u2/a.jpg' }, sb);
  assert.equal(r.status, 403);
  assert.equal(sb.log.rpc.length, 0);
});

test('provider gagal: poin dikembalikan, tidak ada pesan tersimpan, token tidak bocor', async () => {
  const sb = withConv();
  const r = await call(CHAT, sb, { fetchImpl: async () => new Response(`salah ${ENV.THIRTY_API_KEY}`, { status: 401 }) });
  assert.equal(r.status, 502);
  assert.ok(!JSON.stringify(r.json).includes(ENV.THIRTY_API_KEY));
  assert.deepEqual(sb.log.rpc.map((x) => x[0]), ['reserve_ai_points', 'refund_ai_points']);
  assert.equal(sb.log.inserts.length, 0);
});

test('poin habis → 402 dan model tidak dipanggil', async () => {
  let called = false;
  const r = await call(CHAT, withConv({ points: 0 }), { fetchImpl: async () => { called = true; } });
  assert.equal(r.status, 402);
  assert.equal(called, false);
});

test('tanpa sesi → 401; token belum dipasang → 503', async () => {
  assert.equal((await call(CHAT, fakeSupabase({ user: null }))).status, 401);
  assert.equal((await call(CHAT, withConv(), { env: { ...ENV, THIRTY_API_KEY: '' } })).status, 503);
});

test('batas waktu → 504', async () => {
  const hang = (u, { signal }) => new Promise((_, rej) => signal.addEventListener('abort', () => rej(Object.assign(new Error('a'), { name: 'AbortError' }))));
  await assert.rejects(callModel({ env: envOf(ENV), fetchImpl: hang, messages: [], timeoutMs: 10 }), (e) => e.status === 504);
});

test('analisis: JSON valid disimpan; jawaban bukan JSON → 502 dan poin kembali', async () => {
  const good = JSON.stringify({ subject: 'Fisika', problem_text: 'soal', concepts: [{ title: 'a', desc: 'b' }] });
  const tables = { tasks: { id: 't1', title: 'T', description: '', image_url: null } };
  const ok = await call({ action: 'analyze', taskId: 't1' }, fakeSupabase({ tables }), { fetchImpl: okFetch('```json\n' + good + '\n```') });
  assert.equal(ok.status, 200);
  assert.equal(ok.json.analysis.status, 'done');
  const sb = fakeSupabase({ tables });
  const bad = await call({ action: 'analyze', taskId: 't1' }, sb, { fetchImpl: okFetch('maaf') });
  assert.equal(bad.status, 502);
  assert.equal(sb.log.rpc.at(-1)[0], 'refund_ai_points');
  assert.equal(parseAnalysis('{}'), null);
});
