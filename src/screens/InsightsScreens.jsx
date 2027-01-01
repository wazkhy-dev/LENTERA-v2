import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, LogOut } from 'lucide-react';
import {
  AiOrb,
  BackButton,
  CubeWatermark,
  AnimatedNumber,
  ToggleSwitch,
  staggerContainer,
  fadeUpItem,
} from '../components/ui';
import { getDayShortLabel, formatShortDate } from '../utils/dateUtils';
import { useLentera } from '../context/LenteraContext';
import { isIosBrowser, isStandalonePwa } from '../services/deviceNotificationService';

const CONFETTI = [
  { tx: '-75px', ty: '-40px', rot: '140deg', color: '#EE5E14' },
  { tx: '72px', ty: '-36px', rot: '-120deg', color: '#FF9F5A' },
  { tx: '-50px', ty: '-68px', rot: '200deg', color: '#F5A623' },
  { tx: '54px', ty: '-64px', rot: '-180deg', color: '#0D9668' },
  { tx: '-88px', ty: '8px', rot: '90deg', color: '#FBB484' },
  { tx: '88px', ty: '12px', rot: '-90deg', color: '#8B5CF6' },
];

export function SessionSummaryScreen({ profile, score: rawScore, onNavigate }) {
  const { lastFocus } = useLentera();
  const score = rawScore ?? 0;
  const minutes = lastFocus ? Math.floor(lastFocus.elapsedSeconds / 60) : 0;
  return (
    <div className="screen" style={{ background: 'linear-gradient(180deg, #FFE8D7 0%, #FFF8F3 45%, #FFF4ED 100%)', padding: '28px 18px 26px' }}>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        style={{ display: 'flex', flexDirection: 'column', gap: 14, position: 'relative' }}
      >
        <motion.div variants={fadeUpItem} style={{ textAlign: 'center', position: 'relative', paddingTop: 6 }}>
          {/* Celebratory confetti */}
          <div style={{ position: 'absolute', left: '50%', top: 44, pointerEvents: 'none' }}>
            {CONFETTI.map((c, idx) => (
              <span
                key={idx}
                className="confetti-piece"
                style={{
                  '--tx': c.tx,
                  '--ty': c.ty,
                  '--rot': c.rot,
                  background: c.color,
                  animationDelay: `${idx * 0.05}s`,
                }}
              />
            ))}
          </div>

          <AiOrb size="sm" />
          <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.1em', color: 'var(--orange-500)', marginTop: 10 }}>
            RINGKASAN SESI BELAJAR
          </div>
          <h1 style={{ margin: '4px 0 0', fontSize: 22, fontWeight: 800 }}>Kerja bagus, {profile.name}!</h1>
        </motion.div>

        <motion.div variants={fadeUpItem} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            <div className="card-soft" style={{ textAlign: 'center', padding: '12px 6px' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--muted)' }}>Durasi</div>
              <div style={{ fontSize: 14.5, fontWeight: 800, marginTop: 3 }}>
                <AnimatedNumber value={minutes} suffix=" mnt" />
              </div>
            </div>
            <div className="card-soft" style={{ textAlign: 'center', padding: '12px 6px' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--muted)' }}>Evaluasi</div>
              <div style={{ fontSize: 14.5, fontWeight: 800, color: 'var(--orange-500)', marginTop: 3 }}>
                <AnimatedNumber value={score} suffix="%" />
              </div>
            </div>
            <div className="card-soft" style={{ textAlign: 'center', padding: '12px 6px' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--muted)' }}>Total XP</div>
              <div style={{ fontSize: 14.5, fontWeight: 800, marginTop: 3 }}>
                <AnimatedNumber value={profile.xpPoints} suffix=" XP" />
              </div>
            </div>
          </div>

          <div className="card-soft">
            <div style={{ fontSize: 9.5, fontWeight: 800, color: 'var(--orange-500)', letterSpacing: '0.06em', marginBottom: 3 }}>
              MATERI YANG DIPELAJARI
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 800 }}>{lastFocus ? `${lastFocus.subject} — ${lastFocus.topic}` : 'Belum ada sesi fokus'}</div>
          </div>

          <div>
            <div style={{ fontSize: 11.5, fontWeight: 800, marginBottom: 7 }}>Pencapaian Sesi Ini</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <span className="tag-pill peach" style={{ flex: 1, justifyContent: 'center', padding: '8px 10px' }}>
                Streak {profile.streakDays} Hari
              </span>
              <span className="tag-pill peach" style={{ flex: 1, justifyContent: 'center', padding: '8px 10px' }}>
                Evaluasi {score}%
              </span>
            </div>
          </div>

          <div className="card-soft">
            <div style={{ fontSize: 11.5, fontWeight: 800, marginBottom: 4 }}>Rekomendasi Berikutnya dari AI</div>
            <div style={{ fontSize: 11.5, color: 'var(--muted)', lineHeight: 1.45 }}>
              {score >= 80 ? 'Pemahamanmu sudah kuat. Lanjutkan ke tugas berikutnya.' : 'Ulangi beberapa soal latihan bersama AI Tutor sebelum pindah topik.'}
            </div>
          </div>

          <button type="button" className="btn-primary" onClick={() => onNavigate('progress')}>
            Lihat Progres Belajar
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--ink)', padding: '6px 0' }}
          >
            Kembali ke Beranda
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}

export function ProgressScreen({ tasks = [], sessions = [], homeSummary, onCompleteTask, onToast }) {
  const bars = homeSummary?.weeklyBars || [
    { day: 'Sen', minutes: 0, value: 8 },
    { day: 'Sel', minutes: 0, value: 8 },
    { day: 'Rab', minutes: 0, value: 8 },
    { day: 'Kam', minutes: 0, value: 8 },
    { day: 'Jum', minutes: 0, value: 8 },
    { day: 'Sab', minutes: 0, value: 8 },
    { day: 'Min', minutes: 0, value: 8 },
  ];
  const [hovered, setHovered] = useState(() => getDayShortLabel());
  const activeBar = bars.find((b) => b.day === hovered) || bars[0];

  const activeTasks = tasks.filter((t) => t.statusTab !== 'archived');
  const subjectNames = Array.from(new Set(['Matematika', 'Fisika', ...activeTasks.map((t) => t.subject)]));
  const subjects = subjectNames.map((name) => {
    const subTasks = activeTasks.filter((t) => t.subject.toLowerCase() === name.toLowerCase());
    const pct =
      subTasks.length > 0
        ? Math.round(subTasks.reduce((s, t) => s + Number(t.progress || 0), 0) / subTasks.length)
        : 0;
    return { name, pct };
  });

  return (
    <div className="screen">
      <div className="hero-header compact" style={{ paddingBottom: 38 }}>
        <CubeWatermark size={66} style={{ top: -8, right: -8, opacity: 0.18 }} />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <h1 className="hero-title">Progresmu</h1>
          <p className="hero-subtitle">Catatan belajar 7 hari terakhir</p>
        </div>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="screen-body overlap-header with-nav"
      >
        {/* Animated 7-day bar chart */}
        <motion.div variants={fadeUpItem} className="card" style={{ padding: '16px 14px 14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>
              Durasi fokus: <strong style={{ color: 'var(--orange-500)' }}>{activeBar.day} ({activeBar.minutes} mnt)</strong>
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', alignItems: 'end', height: 128, gap: 8, paddingTop: 10 }}>
            {bars.map((b, i) => {
              const isSelected = hovered === b.day;
              return (
                <button
                  key={b.day}
                  type="button"
                  onClick={() => setHovered(b.day)}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: 7 }}
                >
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${b.value}%` }}
                    transition={{ type: 'spring', stiffness: 220, damping: 22, delay: i * 0.06 }}
                    style={{
                      width: 14,
                      borderRadius: 99,
                      background: isSelected
                        ? 'linear-gradient(180deg, #FF7A2F, #D84E09)'
                        : 'linear-gradient(180deg, #F58442, #EE5E14)',
                      opacity: isSelected ? 1 : 0.78,
                      boxShadow: isSelected ? '0 4px 12px rgba(238, 94, 20, 0.35)' : 'none',
                    }}
                  />
                  <span style={{ fontSize: 10.5, fontWeight: isSelected ? 800 : 600, color: isSelected ? 'var(--orange-500)' : 'var(--muted)' }}>
                    {b.day}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {subjects.map((sub) => (
          <motion.div key={sub.name} variants={fadeUpItem} className="card">
            <div className="card-title-row" style={{ marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 800 }}>{sub.name}</span>
              <span style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--ink)' }}>{sub.pct}%</span>
            </div>
            <div style={{ height: 8, borderRadius: 99, background: '#FFE7D4', overflow: 'hidden' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${sub.pct}%` }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                style={{
                  height: '100%',
                  borderRadius: 99,
                  background: 'linear-gradient(90deg, #FF7A2F, #E1560C)',
                }}
              />
            </div>
          </motion.div>
        ))}

        {activeTasks.some((t) => t.statusTab !== 'done') && (
          <motion.div variants={fadeUpItem} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 800 }}>Tugas aktif</div>
            {activeTasks.filter((t) => t.statusTab !== 'done').map((t) => (
              <div key={t.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 700, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.title}</span>
                <button
                  type="button"
                  className="pill-btn peach"
                  onClick={() =>
                    onCompleteTask(t.id)
                      .then(() => onToast('Tugas selesai! (+35 XP)'))
                      .catch((err) => onToast(err.message))
                  }
                >
                  Selesai
                </button>
              </div>
            ))}
          </motion.div>
        )}

        <motion.div variants={fadeUpItem} className="card">
          <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 4 }}>Saran AI</div>
          <div style={{ fontSize: 11.5, color: 'var(--muted)', lineHeight: 1.45 }}>
            {sessions.length === 0
              ? 'Belum ada sesi belajar tercatat. Mulai foto soal atau tambah tugas pertamamu untuk mendapat saran AI.'
              : 'Pertahankan konsistensi sesi belajar harianmu agar penguasaan tiap mata pelajaran merata.'}
          </div>
        </motion.div>

        <motion.div variants={fadeUpItem} className="card">
          <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>Riwayat belajar</div>
          {sessions.length === 0 ? (
            <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
              Belum ada riwayat sesi belajar yang selesai.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11.5 }}>
              {sessions.map((s, idx) => (
                <div key={s.id || idx} style={{ fontWeight: idx === 0 ? 800 : 500, color: idx === 0 ? 'var(--orange-600)' : 'var(--muted)' }}>
                  {s.iso_date ? formatShortDate(s.iso_date) : 'Hari ini'} • {s.duration_minutes ? `${s.duration_minutes} menit` : 'tugas selesai'} ({s.subject}{s.score != null ? ` ${s.score}%` : ''})
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}

export function NotificationsScreen({ notifications, onMarkAllRead, onReadOne, onNavigate, onBack, onToast }) {
  const allRead = notifications.every((n) => !n.unread);
  const { deviceNotifEnabled, toggleDeviceNotifications, sendTestDeviceNotification } = useLentera();

  return (
    <div className="screen">
      <div className="hero-header compact" style={{ paddingBottom: 38 }}>
        <CubeWatermark size={66} style={{ top: -8, right: -8, opacity: 0.18 }} />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <BackButton onClick={() => onBack('dashboard')} />
            {!allRead && (
              <button
                type="button"
                onClick={() => {
                  onMarkAllRead();
                  onToast('Semua notifikasi ditandai dibaca');
                }}
                className="pill-btn"
                style={{ background: '#fff', color: 'var(--ink)', border: 0 }}
              >
                Tandai dibaca
              </button>
            )}
          </div>
          <h1 className="hero-title">Notifikasi</h1>
          <p className="hero-subtitle">Pengingat dan kabar tugasmu</p>
        </div>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="screen-body overlap-header with-nav"
      >
        <motion.div
          variants={fadeUpItem}
          className="card"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            padding: '12px 14px',
            border: '1px solid rgba(238, 94, 20, 0.22)',
            background: 'linear-gradient(135deg, #FFF8F2 0%, #FFEFE3 100%)',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--ink)' }}>
              {deviceNotifEnabled ? 'Notifikasi Perangkat Aktif' : 'Notifikasi ke Layar HP / Laptop'}
            </div>
            <div style={{ fontSize: 10.5, color: 'var(--muted)', marginTop: 2, lineHeight: 1.35 }}>
              {deviceNotifEnabled
                ? 'Pengingat baru akan memunculkan pop-up di layar perangkatmu.'
                : 'Izinkan browser agar pengingat muncul di luar aplikasi.'}
            </div>
          </div>
          <button
            type="button"
            className="pill-btn orange"
            style={{ flexShrink: 0 }}
            onClick={() =>
              (deviceNotifEnabled ? sendTestDeviceNotification() : toggleDeviceNotifications(true))
                .then(() =>
                  onToast(
                    deviceNotifEnabled
                      ? 'Pop-up tes dikirim ke perangkat!'
                      : 'Notifikasi perangkat berhasil diaktifkan!'
                  )
                )
                .catch((err) => onToast(err.message))
            }
          >
            {deviceNotifEnabled ? 'Tes Pop-up' : 'Aktifkan'}
          </button>
        </motion.div>

        {allRead && (
          <motion.div
            variants={fadeUpItem}
            className="card"
            style={{ textAlign: 'center', padding: '22px 18px', border: '1px solid rgba(238, 94, 20, 0.18)' }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 15,
                background: 'var(--orange-100)',
                color: 'var(--orange-500)',
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto 10px',
              }}
            >
              <Bell size={20} />
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--ink)', marginBottom: 4 }}>
              Semua Sudah Terbaca!
            </div>
            <div style={{ fontSize: 11, color: 'var(--muted)', lineHeight: 1.45 }}>
              Tidak ada pengingat tugas baru yang belum dibaca.
            </div>
          </motion.div>
        )}

        {notifications.map((n) => (
          <motion.button
            key={n.id}
            variants={fadeUpItem}
            whileTap={{ scale: 0.985 }}
            onClick={() => {
              onReadOne?.(n.id);
              onNavigate(n.target);
            }}
            className="card"
            style={{ display: 'flex', alignItems: 'flex-start', gap: 10, textAlign: 'left', opacity: n.unread ? 1 : 0.72 }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                marginTop: 5,
                flexShrink: 0,
                background: n.unread ? 'var(--orange-500)' : '#D5CDC6',
              }}
            />
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--ink)' }}>{n.title}</div>
              <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>{n.desc}</div>
            </div>
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}

export function ProfileScreen({ profile, onLogout, onNavigate, onBack, onConfirm, onToast }) {
  const {
    settings,
    updateSettings,
    deviceNotifEnabled,
    deviceNotifPermission,
    toggleDeviceNotifications,
    sendTestDeviceNotification,
  } = useLentera();
  const showIosPwaHint = isIosBrowser() && !isStandalonePwa();

  return (
    <div className="screen">
      <div className="hero-header compact" style={{ paddingBottom: 38 }}>
        <CubeWatermark size={66} style={{ top: -8, right: -8, opacity: 0.18 }} />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ marginBottom: 12 }}>
            <BackButton onClick={() => onBack('dashboard')} />
          </div>
          <div className="hero-eyebrow">AKUN PELAJAR</div>
          <h1 className="hero-title">Profil &amp; Pengaturan</h1>
          <p className="hero-subtitle">Kelola identitas dan preferensi belajarmu</p>
        </div>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="screen-body overlap-header with-nav"
      >
        <motion.div variants={fadeUpItem} className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 15,
                background: 'var(--grad-header)',
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
                fontSize: 18,
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 800 }}>{profile.name}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink-secondary)' }}>{profile.grade}</div>
              <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>{profile.email}</div>
            </div>
            <button
              type="button"
              className="pill-btn peach"
              onClick={() => onNavigate('onboarding', { params: { from: 'profile' } })}
            >
              Edit Profil
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {[
              { val: `${profile.streakDays ?? 0} Hari`, lbl: 'Streak' },
              { val: `${profile.xpPoints ?? 0} XP`, lbl: 'Poin Belajar' },
              { val: `${profile.subjectsList?.length || 3} Mapel`, lbl: 'Prioritas' },
            ].map((st) => (
              <div key={st.lbl} className="card-soft" style={{ textAlign: 'center', padding: '10px 6px' }}>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--ink)' }}>{st.val}</div>
                <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 2 }}>{st.lbl}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={fadeUpItem} className="card">
          <div style={{ fontSize: 13.5, fontWeight: 800, marginBottom: 6 }}>Preferensi &amp; Notifikasi</div>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink)' }}>Target Fokus Harian: {profile.dailyTargetMinutes} Menit</div>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--orange-500)', marginBottom: 12 }}>
            Gaya AI: {profile.aiStyle}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div
              className="card-soft"
              style={{
                padding: '12px 13px',
                border: '1px solid rgba(238, 94, 20, 0.24)',
                background: 'linear-gradient(135deg, #FFF8F2 0%, #FFEFE3 100%)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--ink)' }}>
                    Pop-up Notifikasi ke Device
                  </div>
                  <div style={{ fontSize: 10.5, color: 'var(--muted)', marginTop: 1 }}>
                    {deviceNotifEnabled
                      ? 'Muncul di bar notifikasi HP / Windows'
                      : deviceNotifPermission === 'denied'
                        ? 'Diblokir di pengaturan browser'
                        : 'Aktifkan izin notifikasi browser'}
                  </div>
                </div>
                <ToggleSwitch
                  checked={deviceNotifEnabled}
                  onChange={(val) =>
                    toggleDeviceNotifications(val)
                      .then((on) =>
                        onToast(
                          on
                            ? 'Notifikasi perangkat diaktifkan!'
                            : 'Notifikasi perangkat dinonaktifkan'
                        )
                      )
                      .catch((err) => onToast(err.message))
                  }
                  label="Pop-up Notifikasi ke Device"
                />
              </div>
              {showIosPwaHint && (
                <div style={{ fontSize: 10.5, color: 'var(--orange-600)', lineHeight: 1.35 }}>
                  Tips iPhone/iPad: ketuk tombol Bagikan (Share) di Safari lalu pilih &quot;Add to Home Screen&quot; agar notifikasi iOS aktif.
                </div>
              )}
              <div>
                <button
                  type="button"
                  className="pill-btn peach"
                  onClick={() =>
                    sendTestDeviceNotification()
                      .then(() => onToast('Pop-up tes dikirim ke layar perangkat!'))
                      .catch((err) => onToast(err.message))
                  }
                >
                  Kirim Tes Pop-up ke Layar
                </button>
              </div>
            </div>

            {[
              { key: 'deadline', label: 'Pengingat Deadline Tugas' },
              { key: 'daily', label: 'Ajakan Belajar Sore (16.00)' },
              { key: 'weekly', label: 'Ringkasan Mingguan' },
            ].map((item) => (
              <div
                key={item.key}
                className="card-soft"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 13px' }}
              >
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>{item.label}</span>
                <ToggleSwitch
                  checked={settings[item.key]}
                  onChange={(val) => updateSettings({ [item.key]: val }).catch((err) => onToast(err.message))}
                  label={item.label}
                />
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={fadeUpItem} className="card">
          <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 3 }}>Pengaturan Akun</div>
          <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 12 }}>
            Masuk sebagai {profile.email}
          </div>
          <button
            type="button"
            onClick={() =>
              onConfirm({
                title: 'Keluar dari akun?',
                message: 'Kamu perlu masuk lagi untuk melanjutkan progres belajarmu.',
                confirmLabel: 'Keluar',
                danger: true,
                onConfirm: async () => {
                  if (onLogout) await onLogout();
                  onToast('Berhasil keluar dari akun');
                  onNavigate('login', { reset: true });
                },
              })
            }
            style={{
              width: '100%',
              height: 44,
              borderRadius: 99,
              background: 'var(--danger-bg)',
              color: 'var(--danger)',
              fontSize: 13,
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <LogOut size={15} />
            Keluar dari Akun
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
