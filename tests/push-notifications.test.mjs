import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handlePushRequest } from '../supabase/functions/push/handler.js';

function makeMockAdmin(initialSubs) {
  let subs = [...initialSubs];
  return {
    getSubs: () => subs,
    client: () => ({
      from: (table) => {
        assert.equal(table, 'push_subscriptions');
        return {
          select: () => ({
            eq: (_col, uid) => Promise.resolve({ data: subs.filter((s) => s.user_id === uid), error: null }),
          }),
          delete: () => ({
            in: (_col, ids) => {
              subs = subs.filter((s) => !ids.includes(s.id));
              return Promise.resolve({ error: null });
            },
          }),
        };
      },
    }),
  };
}

test('push handler: mengirim Web Push dan menghapus langganan kedaluwarsa (410)', async () => {
  const mock = makeMockAdmin([
    { id: 's1', user_id: 'u1', endpoint: 'https://push.example/ok', p256dh: 'k1', auth: 'a1' },
    { id: 's2', user_id: 'u1', endpoint: 'https://push.example/gone', p256dh: 'k2', auth: 'a2' },
  ]);
  const delivered = [];

  const req = new Request('http://localhost/push', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-webhook-secret': 'rahasia' },
    body: JSON.stringify({
      record: {
        id: 'n1',
        user_id: 'u1',
        title: 'Jadwal segera dimulai',
        body: 'Matematika pukul 19:00',
        target: 'calendar',
      },
    }),
  });

  const envMap = {
    PUSH_WEBHOOK_SECRET: 'rahasia',
    VAPID_PUBLIC_KEY: 'pub_key',
    VAPID_PRIVATE_KEY: 'priv_key',
    SUPABASE_URL: 'https://x.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'svc',
  };

  const resp = await handlePushRequest(req, {
    env: (k) => envMap[k] || '',
    createClient: mock.client,
    sendWebPush: async (sub, payload) => {
      if (sub.endpoint.endsWith('/gone')) {
        const err = new Error('Gone');
        err.statusCode = 410;
        throw err;
      }
      delivered.push(JSON.parse(payload));
    },
  });

  assert.equal(resp.status, 200);
  const json = await resp.json();
  assert.deepEqual(json, { sent: 1, cleaned: 1 });
  assert.equal(delivered.length, 1);
  assert.equal(delivered[0].title, 'Jadwal segera dimulai');
  assert.equal(mock.getSubs().length, 1);
});

test('push handler: menolak webhook tanpa secret yang cocok (401)', async () => {
  const req = new Request('http://localhost/push', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ record: { user_id: 'u1', title: 'Tes' } }),
  });
  const resp = await handlePushRequest(req, {
    env: (k) => (k === 'PUSH_WEBHOOK_SECRET' ? 'rahasia' : 'isi'),
    createClient: () => ({}),
    sendWebPush: async () => {},
  });
  assert.equal(resp.status, 401);
});
