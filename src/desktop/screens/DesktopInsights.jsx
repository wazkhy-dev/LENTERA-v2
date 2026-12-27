import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, ArrowRight, LogOut } from 'lucide-react';
import { CubeWatermark } from '../../components/ui';
import { WEEKLY_BARS } from '../../data/mockData';
import { DESKTOP_LEARNING_SESSIONS } from '../desktopData';

/* ============ N. DESKTOP LEARNING PROGRESS ============ */
export function DesktopProgress({ onNavigate }) {
  const [activeDay, setActiveDay] = useState('Kam');
  const selectedBar = WEEKLY_BARS.find((b) => b.day === activeDay) || WEEKLY_BARS[3];

  const subjects = [
    { name: 'Matematika', pct: 84, meta: '9 sesi • Persamaan Linear & Operasi Aljabar' },
    { name: 'Fisika', pct: 45, meta: '4 sesi • Hukum II Newton & Vektor Gaya' },
    { name: 'Biologi', pct: 64, meta: '5 sesi • Struktur Organel & Respirasi Sel' },
  ];

  return (
    <div className="d-container">
      <div className="d-hero">
        <CubeWatermark size={82} className="d-cube-float" style={{ right: 24, top: -6, opacity: 0.24 }} />
        <div>
          <div className="d-hero-eyebrow">LEARNING PROGRESS &amp; ANALITIK BELAJAR</div>
          <h1 className="d-hero-title">Progresmu — 7 Hari Terakhir</h1>
          <p className="d-hero-sub">Data statistik learning_sessions disimpan terpisah sehingga tetap utuh walau foto tugas lama dihapus</p>
        </div>
      </div>

      <div className="d-grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* 7-day bar chart */}
          <div className="d-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 className="d-section-title">Grafik Perkembangan Fokus Mingguan</h2>
              <span style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--d-primary)' }}>
                Total: 344 Menit ({selectedBar.day}: {selectedBar.minutes} mnt)
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', alignItems: 'end', height: 180, gap: 12, padding: '12px 10px 0' }}>
              {WEEKLY_BARS.map((b, i) => {
                const isSelected = activeDay === b.day;
                return (
                  <button
                    key={b.day}
                    type="button"
                    onClick={() => setActiveDay(b.day)}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: 10 }}
                  >
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${b.value}%` }}
                      transition={{ type: 'spring', stiffness: 200, damping: 22, delay: i * 0.05 }}
                      style={{
                        width: 22,
                        borderRadius: 99,
                        background: isSelected ? 'linear-gradient(180deg, #FF7A2F, #D84E09)' : 'linear-gradient(180deg, #F58442, #EE5E14)',
                        opacity: isSelected ? 1 : 0.78,
                        boxShadow: isSelected ? '0 6px 14px rgba(238, 94, 20, 0.34)' : 'none',
                      }}
                    />
                    <span style={{ fontSize: 11.5, fontWeight: isSelected ? 800 : 600, color: isSelected ? 'var(--d-primary)' : 'var(--d-muted)' }}>
                      {b.day}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subject Mastery */}
          <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 className="d-section-title">Penguasaan Mata Pelajaran</h2>
            {subjects.map((s) => (
              <div key={s.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 800 }}>{s.name}</span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--d-primary)' }}>{s.pct}%</span>
                </div>
                <div style={{ height: 9, borderRadius: 99, background: '#FFE7D4', overflow: 'hidden', marginBottom: 4 }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${s.pct}%` }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    style={{ height: '100%', borderRadius: 99, background: 'var(--d-grad-btn)' }}
                  />
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--d-muted)' }}>{s.meta}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Recommendations + Sessions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="d-section-title">Rekomendasi AI Berdasarkan Evaluasi</h2>
            <p style={{ margin: 0, fontSize: 12.5, color: 'var(--d-muted)', lineHeight: 1.55 }}>
              Skor Fisika (Analisis Gaya Gesek) masih 60% dengan label Perlu Latihan Lagi. Coba sesi pendek 20 menit sore ini agar penguasaan naik di atas 75%.
            </p>
            <button type="button" className="d-btn-primary" style={{ width: '100%' }} onClick={() => onNavigate('chat', { initial: 'Bantu aku sesi penguatan Fisika Hukum II Newton' })}>
              Mulai Sesi Penguatan Fisika <ArrowRight size={15} />
            </button>
          </div>

          <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 className="d-section-title">Riwayat Pembelajaran (learning_sessions)</h2>
            <div className="d-card-peach" style={{ fontSize: 11.5, color: 'var(--d-deep)' }}>
              <strong>Kebijakan Retensi:</strong> Statistik sesi tetap terjaga meskipun dokumen tugas asli telah dihapus dari My Tasks.
            </div>
            {DESKTOP_LEARNING_SESSIONS.map((ls) => (
              <div key={ls.id} className="d-card-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 800 }}>{ls.date}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--d-muted)', marginTop: 2 }}>{ls.subtitle}</div>
                </div>
                <span className={`d-pill ${ls.ok ? 'mint' : 'peach'}`}>{ls.score}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============ O. DESKTOP NOTIFICATIONS ============ */
export function DesktopNotifications({ notifications, onMarkAllRead, onReadOne, onNavigate, onToast }) {
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(notifications[0]?.id || null);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const visible = filter === 'unread' ? notifications.filter((n) => n.unread) : notifications;
  const selected = notifications.find((n) => n.id === selectedId) || visible[0];

  return (
    <div className="d-container">
      <div className="d-hero">
        <CubeWatermark size={82} className="d-cube-float" style={{ right: 24, top: -6, opacity: 0.24 }} />
        <div>
          <div className="d-hero-eyebrow">PUSAT PENGINGAT &amp; KABAR TUGAS</div>
          <h1 className="d-hero-title">Notifikasi</h1>
          <p className="d-hero-sub">Pantau pengingat deadline tugas, jadwal fokus harian, dan pembaruan jadwal dari AI</p>
        </div>
        <button
          type="button"
          className="d-btn-white"
          onClick={() => {
            onMarkAllRead();
            onToast('Semua notifikasi ditandai dibaca');
          }}
        >
          Tandai Dibaca
        </button>
      </div>

      <div className="d-grid-2">
        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" onClick={() => setFilter('all')} className={`d-pill ${filter === 'all' ? 'active' : ''}`}>
              Semua ({notifications.length})
            </button>
            <button type="button" onClick={() => setFilter('unread')} className={`d-pill ${filter === 'unread' ? 'active' : ''}`}>
              Belum Dibaca ({unreadCount})
            </button>
          </div>

          {visible.length === 0 ? (
            <div className="d-card-soft" style={{ textAlign: 'center', padding: 32, color: 'var(--d-muted)', fontSize: 13 }}>
              Semua notifikasi sudah dibaca!
            </div>
          ) : (
            visible.map((n) => {
              const isSelected = selected?.id === n.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(n.id);
                    onReadOne(n.id);
                  }}
                  className="d-card-soft"
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 12,
                    textAlign: 'left',
                    borderColor: isSelected ? 'var(--d-primary)' : undefined,
                    background: isSelected ? 'var(--d-peach-soft)' : undefined,
                  }}
                >
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', marginTop: 6, background: n.unread ? 'var(--d-primary)' : '#D5CDC6', flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 800 }}>{n.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--d-muted)', marginTop: 2 }}>{n.shortDesc}</div>
                    </div>
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--d-muted)', whiteSpace: 'nowrap' }}>
                    {n.timeAgo.split('•')[0]}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detail Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {selected && (
            <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 className="d-section-title">Detail Notifikasi Terpilih</h2>
              <div className="d-card-soft">
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--d-primary)', marginBottom: 4 }}>{selected.timeAgo}</div>
                <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 6 }}>{selected.title}</div>
                <div style={{ fontSize: 12.5, color: 'var(--d-muted)', lineHeight: 1.55 }}>{selected.fullDesc}</div>
              </div>
              <button type="button" className="d-btn-primary" style={{ width: '100%' }} onClick={() => onNavigate(selected.target)}>
                {selected.cta} <ArrowRight size={15} />
              </button>
            </div>
          )}

          <div className="d-card" style={{ textAlign: 'center', padding: 26 }}>
            <div style={{ width: 48, height: 48, borderRadius: 15, background: 'var(--d-peach-soft)', color: 'var(--d-primary)', display: 'grid', placeItems: 'center', margin: '0 auto 10px' }}>
              <Bell size={20} />
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 800 }}>
              {unreadCount === 0 ? 'Semua Sudah Terbaca!' : 'Status Notifikasi'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--d-muted)', margin: '4px 0 12px' }}>
              {unreadCount === 0 ? 'Semua pengingat tugas dan kabar belajarmu sudah selesai dibaca dengan rapi.' : `Masih ada ${unreadCount} pengingat belum dibaca.`}
            </div>
            <span className="d-pill peach">{unreadCount === 0 ? 'Semua Terbaca' : `${unreadCount} Belum Dibaca`}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============ P. DESKTOP PROFILE & SETTINGS ============ */
export function DesktopProfile({ profile, setProfile, onNavigate, onConfirm, onToast }) {
  const [name, setName] = useState(profile.name);
  const [level, setLevel] = useState(profile.level || 'SMA / SMK');
  const [kelas, setKelas] = useState(profile.kelas || 'Kelas 11');
  const [toggles, setToggles] = useState({
    deadline: true,
    daily: true,
    aiTopic: true,
    weeklyReport: false,
  });

  const handleSave = (e) => {
    e.preventDefault();
    setProfile({
      ...profile,
      name: name.trim() || 'Rezqa',
      level,
      kelas,
      grade: `${level} • ${kelas}`,
    });
    onToast('Perubahan profil berhasil disimpan!');
  };

  return (
    <div className="d-container">
      <div className="d-hero">
        <CubeWatermark size={82} className="d-cube-float" style={{ right: 24, top: -6, opacity: 0.24 }} />
        <div>
          <div className="d-hero-eyebrow">PROFIL PELAJAR &amp; PENGATURAN AKUN</div>
          <h1 className="d-hero-title">Profil &amp; Pengaturan</h1>
          <p className="d-hero-sub">Kelola data diri, jenjang kelas, gaya bimbingan AI, pengingat notifikasi, dan akun Google</p>
        </div>
      </div>

      <div className="d-grid-even">
        {/* Left Profile & Form */}
        <form onSubmit={handleSave} className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--d-grad-header)', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 22, fontWeight: 800 }}>
              {(name || 'R').charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800 }}>{name}</div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--d-ink-2)' }}>{level} • {kelas}</div>
              <div style={{ fontSize: 11.5, color: 'var(--d-muted)' }}>rezqa.student@gmail.com</div>
            </div>
          </div>

          <div className="d-grid-3">
            {[
              { val: '6 Hari', lbl: 'Streak Belajar' },
              { val: '235 XP', lbl: 'Poin Belajar' },
              { val: '3 Mapel', lbl: 'Fokus Utama' },
            ].map((st) => (
              <div key={st.lbl} className="d-card-soft" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 16, fontWeight: 800 }}>{st.val}</div>
                <div style={{ fontSize: 11, color: 'var(--d-muted)', marginTop: 2 }}>{st.lbl}</div>
              </div>
            ))}
          </div>

          <h2 className="d-section-title" style={{ marginTop: 4 }}>Edit Profil Pelajar</h2>

          <div>
            <label className="d-label" htmlFor="dp-name">Nama Panggilan</label>
            <input id="dp-name" className="d-input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="d-grid-even" style={{ gap: 12 }}>
            <div>
              <label className="d-label" htmlFor="dp-level">Jenjang Pendidikan</label>
              <input id="dp-level" className="d-input" value={level} onChange={(e) => setLevel(e.target.value)} />
            </div>
            <div>
              <label className="d-label" htmlFor="dp-kelas">Kelas / Tingkat</label>
              <input id="dp-kelas" className="d-input" value={kelas} onChange={(e) => setKelas(e.target.value)} />
            </div>
          </div>

          <div>
            <div className="d-label">Preferensi Target Fokus &amp; Gaya AI</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="d-pill peach">Target: 45 Menit / Hari</span>
              <span className="d-pill active">AI: Bertahap (Sokratik)</span>
            </div>
          </div>

          <button type="submit" className="d-btn-primary" style={{ width: '100%' }}>
            Simpan Perubahan Profil
          </button>
        </form>

        {/* Right Notification Toggles & Account */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="d-section-title">Pengaturan Notifikasi</h2>
            {[
              { key: 'deadline', title: 'Pengingat Deadline Tugas', desc: 'Notifikasi 30 menit sebelum batas waktu' },
              { key: 'daily', title: 'Jadwal Belajar Harian', desc: 'Pengingat rutin pukul 16.00 sesuai preferensi' },
              { key: 'aiTopic', title: 'Rekomendasi Topik dari AI', desc: 'Saran penguatan materi berdasarkan evaluasi' },
              { key: 'weeklyReport', title: 'Laporan Mingguan Progres', desc: 'Ringkasan statistik belajar setiap Minggu' },
            ].map((item) => (
              <div key={item.key} className="d-card-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800 }}>{item.title}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--d-muted)', marginTop: 1 }}>{item.desc}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setToggles({ ...toggles, [item.key]: !toggles[item.key] })}
                  className={`d-toggle ${toggles[item.key] ? 'on' : ''}`}
                  aria-label={item.title}
                >
                  <motion.span className="d-toggle-thumb" layout style={{ marginLeft: toggles[item.key] ? 'auto' : 0 }} />
                </button>
              </div>
            ))}
          </div>

          <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="d-section-title">Pengaturan Akun &amp; Keamanan</h2>
            <div className="d-card-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 800 }}>Google Sign-In Terhubung</div>
                <div style={{ fontSize: 11.5, color: 'var(--d-muted)' }}>rezqa.student@gmail.com • Row-Level Security Aktif</div>
              </div>
              <span className="d-pill mint">Aktif</span>
            </div>
            <div className="d-grid-even" style={{ gap: 10 }}>
              <button type="button" className="d-btn-secondary" onClick={() => onNavigate('onboarding')}>
                Ulangi Onboarding
              </button>
              <button
                type="button"
                onClick={() =>
                  onConfirm({
                    title: 'Keluar dari akun?',
                    message: 'Kamu perlu masuk lagi untuk melanjutkan progres belajarmu.',
                    confirmLabel: 'Keluar',
                    danger: true,
                    onConfirm: () => {
                      onToast('Berhasil keluar dari akun');
                      onNavigate('login');
                    },
                  })
                }
                style={{
                  height: 44,
                  borderRadius: 999,
                  background: 'var(--d-danger-bg)',
                  color: 'var(--d-danger)',
                  fontSize: 13,
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <LogOut size={15} /> Keluar dari Akun
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
