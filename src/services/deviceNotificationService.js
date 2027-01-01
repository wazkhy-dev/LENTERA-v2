import { supabase, isSupabaseConfigured } from '../lib/supabase.js';

const PREF_KEY = 'lentera_device_notif_enabled_v1';
const SEEN_KEY = 'lentera_seen_device_notifs_v1';
const VAPID_PUBLIC_KEY = (import.meta.env?.VITE_VAPID_PUBLIC_KEY || '').trim();

let swRegistrationPromise = null;
let swListenerAttached = false;

export function isIosBrowser() {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent || '');
}

export function isStandalonePwa() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches === true ||
    window.navigator?.standalone === true
  );
}

export function isDeviceNotificationSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getDeviceNotificationPermission() {
  if (!isDeviceNotificationSupported()) return 'unsupported';
  return window.Notification.permission; // 'default' | 'granted' | 'denied'
}

export function isDeviceNotifEnabledPref() {
  if (typeof localStorage === 'undefined') return false;
  const raw = localStorage.getItem(PREF_KEY);
  if (raw === 'false') return false;
  if (raw === 'true') return true;
  return getDeviceNotificationPermission() === 'granted';
}

export function setDeviceNotifEnabledPref(enabled) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(PREF_KEY, enabled ? 'true' : 'false');
}

function readSeenIds() {
  if (typeof localStorage === 'undefined') return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSeenIds(ids) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(ids.slice(-120)));
  } catch {
    // ignore storage quota errors
  }
}

export function seedSeenNotificationIds(ids = []) {
  if (!ids.length) return;
  const set = new Set(readSeenIds());
  for (const id of ids) {
    if (id) set.add(String(id));
  }
  writeSeenIds([...set]);
}

export function hasSeenNotificationId(id) {
  if (!id) return false;
  return readSeenIds().includes(String(id));
}

export function markSeenNotificationId(id) {
  if (!id) return;
  const list = readSeenIds();
  const key = String(id);
  if (!list.includes(key)) {
    list.push(key);
    writeSeenIds(list);
  }
}

export function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function emitNotificationNavigate(target) {
  if (typeof window === 'undefined' || !target) return;
  window.dispatchEvent(new CustomEvent('lentera:navigate', { detail: { target } }));
}

export async function registerLenteraServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null;

  if (!swListenerAttached) {
    swListenerAttached = true;
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data?.type === 'NOTIFICATION_CLICK' && event.data?.target) {
        emitNotificationNavigate(event.data.target);
      }
    });
  }

  if (!swRegistrationPromise) {
    swRegistrationPromise = navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .catch((err) => {
        swRegistrationPromise = null;
        console.warn('Service Worker gagal didaftarkan:', err?.message);
        return null;
      });
  }
  return swRegistrationPromise;
}

export async function syncWebPushSubscription(userId, registration = null) {
  if (!VAPID_PUBLIC_KEY || !isSupabaseConfigured || !supabase || !userId) return null;
  const reg = registration || (await registerLenteraServiceWorker());
  if (!reg?.pushManager) return null;

  try {
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });
    }
    const json = sub.toJSON();
    const endpoint = json?.endpoint;
    const p256dh = json?.keys?.p256dh;
    const auth = json?.keys?.auth;
    if (!endpoint || !p256dh || !auth) return null;

    await supabase.from('push_subscriptions').upsert(
      {
        user_id: userId,
        endpoint,
        p256dh,
        auth,
        user_agent: typeof navigator !== 'undefined' ? (navigator.userAgent || '').slice(0, 250) : '',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,endpoint' }
    );
    return sub;
  } catch (err) {
    console.warn('Gagal menyinkronkan Web Push subscription:', err?.message);
    return null;
  }
}

export async function removeWebPushSubscription(userId) {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.getRegistration('/');
    const sub = await reg?.pushManager?.getSubscription();
    const endpoint = sub?.endpoint;
    if (sub) await sub.unsubscribe().catch(() => {});
    if (endpoint && isSupabaseConfigured && supabase && userId) {
      await supabase
        .from('push_subscriptions')
        .delete()
        .eq('user_id', userId)
        .eq('endpoint', endpoint);
    }
  } catch {
    // ignore cleanup errors
  }
}

export async function showDeviceNotification({
  id = null,
  title,
  body = '',
  target = 'notifications',
  tag = null,
  force = false,
  renotify = false,
}) {
  if (!isDeviceNotificationSupported()) return false;
  if (getDeviceNotificationPermission() !== 'granted') return false;
  if (!force && !isDeviceNotifEnabledPref()) return false;

  if (id && !force) {
    if (hasSeenNotificationId(id)) return false;
    markSeenNotificationId(id);
  }

  const finalTitle = title || 'Lentera — Pengingat Belajar';
  const finalTag = tag || (id ? `lentera-${id}` : `lentera-${Date.now()}`);
  const options = {
    body,
    icon: '/lentera-logo.png',
    badge: '/lentera-logo.png',
    tag: finalTag,
    renotify,
    vibrate: [180, 80, 180],
    data: {
      target,
      url: `/?target=${encodeURIComponent(target)}`,
    },
  };

  // Utamakan Service Worker showNotification (wajib di Android Chrome & PWA terinstal)
  try {
    const reg = await registerLenteraServiceWorker();
    if (reg && typeof reg.showNotification === 'function') {
      await reg.showNotification(finalTitle, options);
      return true;
    }
  } catch {
    // lanjut ke fallback window.Notification
  }

  try {
    const notif = new window.Notification(finalTitle, {
      body,
      icon: '/lentera-logo.png',
      tag: finalTag,
    });
    notif.onclick = () => {
      window.focus?.();
      emitNotificationNavigate(target);
      notif.close?.();
    };
    return true;
  } catch {
    return false;
  }
}

export async function enableDeviceNotifications(userId = null) {
  if (!isDeviceNotificationSupported()) {
    if (isIosBrowser() && !isStandalonePwa()) {
      throw new Error(
        'Di iPhone/iPad, pilih tombol Share (Bagikan) → "Add to Home Screen" terlebih dahulu untuk mengaktifkan notifikasi perangkat.'
      );
    }
    throw new Error('Browser pada perangkat ini belum mendukung sistem Notifikasi Web.');
  }

  let permission = getDeviceNotificationPermission();
  if (permission === 'default') {
    permission = await window.Notification.requestPermission();
  }

  if (permission === 'denied') {
    setDeviceNotifEnabledPref(false);
    throw new Error(
      'Izin notifikasi diblokir di browser. Klik ikon pengaturan/gembok di sebelah kiri alamat URL lalu ubah Notifications menjadi "Allow / Izinkan".'
    );
  }

  if (permission !== 'granted') {
    setDeviceNotifEnabledPref(false);
    throw new Error('Izin notifikasi belum diberikan.');
  }

  setDeviceNotifEnabledPref(true);
  const reg = await registerLenteraServiceWorker();
  await syncWebPushSubscription(userId, reg);

  await showDeviceNotification({
    title: 'Notifikasi Perangkat Aktif!',
    body: 'Lentera siap memunculkan pengingat tugas, jadwal belajar, dan timer fokus ke layar perangkatmu.',
    target: 'notifications',
    tag: 'lentera-welcome-device',
    force: true,
    renotify: true,
  });

  return 'granted';
}

export async function disableDeviceNotifications(userId = null) {
  setDeviceNotifEnabledPref(false);
  await removeWebPushSubscription(userId);
}
