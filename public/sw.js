/* Service Worker LENTERA — Menangani Web Push & Notifikasi Banner Perangkat (OS/HP) */

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

function buildNotificationOptions(payload = {}) {
  const target = payload.target || 'notifications';
  return {
    body: payload.body || 'Ada pengingat belajar baru di Lentera.',
    icon: payload.icon || '/lentera-logo.png',
    badge: payload.badge || '/lentera-logo.png',
    tag: payload.tag || payload.id || `lentera-${Date.now()}`,
    renotify: Boolean(payload.renotify),
    vibrate: [180, 80, 180],
    data: {
      target,
      url: `/?target=${encodeURIComponent(target)}`,
    },
  };
}

// Menangkap paket Web Push dari server (tetap muncul walau tab/browser ditutup)
self.addEventListener('push', (event) => {
  let payload = {};
  if (event.data) {
    try {
      payload = event.data.json();
    } catch {
      payload = { title: 'Lentera Belajar', body: event.data.text() };
    }
  }
  const title = payload.title || 'Lentera — Pengingat Belajar';
  event.waitUntil(self.registration.showNotification(title, buildNotificationOptions(payload)));
});

// Menangkap permintaan tampilkan notifikasi OS dari tab aplikasi aktif (penting untuk Android & PWA)
self.addEventListener('message', (event) => {
  const msg = event.data;
  if (msg && msg.type === 'SHOW_LOCAL_NOTIFICATION') {
    const title = msg.payload?.title || 'Lentera — Pengingat Belajar';
    event.waitUntil(self.registration.showNotification(title, buildNotificationOptions(msg.payload)));
  }
});

// Saat banner notifikasi di Windows / macOS / HP diklik pengguna
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = event.notification.data?.target || 'notifications';
  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ('focus' in client) {
          client.postMessage({ type: 'NOTIFICATION_CLICK', target });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return null;
    })
  );
});
