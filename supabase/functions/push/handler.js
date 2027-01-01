// Logika Edge Function Web Push. Ditulis sebagai JS murni agar dapat diuji di Node.

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/**
 * Mengirim Web Push ke seluruh perangkat terdaftar milik user saat ada baris baru di public.notifications
 * (dapat dipanggil lewat Supabase Database Webhook pada INSERT public.notifications).
 */
export async function handlePushRequest(req, { env, createClient, sendWebPush }) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Metode tidak didukung.' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const reply = (status, payload) =>
    new Response(JSON.stringify(payload), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });

  try {
    const webhookSecret = env('PUSH_WEBHOOK_SECRET');
    if (webhookSecret) {
      const provided = req.headers.get('x-webhook-secret') || '';
      if (provided !== webhookSecret) {
        throw new HttpError(401, 'Secret webhook tidak sesuai.');
      }
    }

    const vapidPublic = env('VAPID_PUBLIC_KEY');
    const vapidPrivate = env('VAPID_PRIVATE_KEY');
    const vapidSubject = env('VAPID_SUBJECT') || 'mailto:noreply@lentera.app';
    if (!vapidPublic || !vapidPrivate) {
      throw new HttpError(503, 'VAPID key belum dikonfigurasi di server.');
    }

    const body = await req.json().catch(() => null);
    const record = body?.record || body;
    const userId = record?.user_id;
    const title = String(record?.title || '').trim();
    if (!userId || !title) {
      throw new HttpError(400, 'Payload notifikasi tidak lengkap (user_id & title wajib).');
    }

    const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
      auth: { persistSession: false },
    });

    const { data: subs, error } = await admin
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('user_id', userId);
    if (error) throw new HttpError(500, 'Gagal memuat daftar perangkat.');
    if (!subs?.length) return reply(200, { sent: 0, cleaned: 0 });

    const payload = JSON.stringify({
      id: record.id || null,
      title,
      body: String(record.body || ''),
      target: record.target || 'notifications',
      tag: record.dedupe_key || `notif-${record.id || Date.now()}`,
      icon: '/lentera-logo.png',
    });

    let sent = 0;
    const expiredIds = [];

    for (const sub of subs) {
      try {
        await sendWebPush(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          payload,
          { vapidSubject, vapidPublic, vapidPrivate }
        );
        sent += 1;
      } catch (err) {
        const statusCode = err?.statusCode || err?.status;
        if (statusCode === 404 || statusCode === 410) {
          expiredIds.push(sub.id);
        } else {
          console.error('Web Push gagal:', statusCode || err?.message);
        }
      }
    }

    if (expiredIds.length) {
      await admin.from('push_subscriptions').delete().in('id', expiredIds);
    }

    return reply(200, { sent, cleaned: expiredIds.length });
  } catch (err) {
    if (err instanceof HttpError) return reply(err.status, { error: err.message });
    console.error('push function:', err?.message);
    return reply(500, { error: 'Terjadi kesalahan di server push.' });
  }
}
