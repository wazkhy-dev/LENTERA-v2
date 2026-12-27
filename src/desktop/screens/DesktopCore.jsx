import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Camera,
  Sparkles,
  Clock,
  Plus,
  ChevronLeft,
  ChevronRight,
  Search,
  MoreHorizontal,
  ArrowRight,
  Upload,
} from 'lucide-react';
import { CubeWatermark, DonutChart, SparklineChart } from '../../components/ui';

const COLOR_MAP = {
  orange: { bg: '#EE5E14', soft: '#FFE8D7' },
  blue: { bg: '#2F95EC', soft: '#E8F4FE' },
  purple: { bg: '#8B5CF6', soft: '#F2ECFE' },
  amber: { bg: '#F5A623', soft: '#FEF5E4' },
};

/* ============ C. DESKTOP DASHBOARD ============ */
export function DesktopDashboard({ profile, events, onNavigate }) {
  const [selectedDay, setSelectedDay] = useState(14);
  const weekDays = [
    { label: 'Sen', num: 14 },
    { label: 'Sel', num: 15 },
    { label: 'Rab', num: 16 },
    { label: 'Kam', num: 17 },
    { label: 'Jum', num: 18 },
    { label: 'Sab', num: 19 },
    { label: 'Min', num: 20 },
  ];

  const quickCards = [
    { title: 'Latihan Soal', desc: 'Bimbingan bertahap', icon: FileText, target: 'guided' },
    { title: 'Foto Tugas', desc: 'Scan kertas soal', icon: Camera, target: 'upload' },
    { title: 'Lentera AI Tutor', desc: 'Homepage Tanya AI', icon: Sparkles, target: 'ai-home' },
    { title: 'Mode Fokus', desc: 'Timer Pomodoro', icon: Clock, target: 'focus' },
  ];

  const todayEvents = events.filter((e) => e.day === selectedDay);
  const listEvents = todayEvents.length > 0 ? todayEvents : events.slice(0, 4);

  return (
    <div className="d-container">
      <div className="d-hero">
        <CubeWatermark size={86} className="d-cube-float" style={{ right: 24, top: -6, opacity: 0.24 }} />
        <div>
          <div className="d-hero-eyebrow">BERANDA PELAJAR • SENIN, 14 DESEMBER 2026</div>
          <h1 className="d-hero-title">Halo, {profile.name}! Siap lanjut belajar hari ini?</h1>
          <p className="d-hero-sub">Streak belajar 5 hari berturut-turut • Target fokus harian 45 menit</p>
        </div>
      </div>

      <div className="d-grid-2">
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Progress Card */}
          <div className="d-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h2 className="d-section-title">Penyelesaian Tugas Hari Ini</h2>
              <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--d-primary)' }}>65%</span>
            </div>
            <div style={{ height: 10, borderRadius: 99, background: '#FFE7D4', overflow: 'hidden', marginBottom: 14 }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '65%' }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                style={{ height: '100%', borderRadius: 99, background: 'var(--d-grad-btn)' }}
              />
            </div>
            <div className="d-card-soft" style={{ fontSize: 12, fontWeight: 700, color: 'var(--d-ink-2)', marginBottom: 14 }}>
              Rekomendasi AI: Kerjakan 3 soal Persamaan Linear sebelum deadline pukul 19.00.
            </div>
            <button type="button" className="d-btn-primary" onClick={() => onNavigate('guided')}>
              Mulai mengerjakan tugas
            </button>
          </div>

          {/* 4 Quick Action Cards */}
          <div className="d-grid-4">
            {quickCards.map((qc) => {
              const Icon = qc.icon;
              return (
                <motion.button
                  key={qc.title}
                  type="button"
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onNavigate(qc.target)}
                  className="d-card"
                  style={{ textAlign: 'left', padding: 15 }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 11,
                      background: 'var(--d-peach-soft)',
                      color: 'var(--d-primary)',
                      display: 'grid',
                      placeItems: 'center',
                      marginBottom: 10,
                    }}
                  >
                    <Icon size={18} />
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--d-ink)' }}>{qc.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--d-muted)', marginTop: 2 }}>{qc.desc}</div>
                </motion.button>
              );
            })}
          </div>

          {/* Weekly Statistics Card */}
          <div className="d-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 className="d-section-title">Statistik &amp; Perkembangan Mingguan</h2>
              <button
                type="button"
                onClick={() => onNavigate('progress')}
                style={{ fontSize: 12, fontWeight: 700, color: 'var(--d-primary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                Lihat detail progres <ArrowRight size={13} />
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <div style={{ textAlign: 'center' }}>
                <DonutChart percent={80} size={102} />
                <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--d-muted)', marginTop: 6 }}>Konsistensi Fokus</div>
              </div>
              <div style={{ flex: 1 }}>
                <SparklineChart />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Calendar Strip + Today Schedule */}
        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="d-section-title">Desember 2026</h2>
            <button type="button" onClick={() => onNavigate('calendar')} style={{ fontSize: 12, fontWeight: 700, color: 'var(--d-primary)' }}>
              Buka Kalender
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center' }}>
            {weekDays.map((d) => {
              const active = selectedDay === d.num;
              return (
                <button
                  key={d.num}
                  type="button"
                  onClick={() => setSelectedDay(d.num)}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
                >
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--d-muted)' }}>{d.label}</span>
                  <span
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 12,
                      fontWeight: 800,
                      background: active ? 'var(--d-primary)' : 'transparent',
                      color: active ? '#fff' : 'var(--d-ink)',
                      boxShadow: active ? '0 4px 10px rgba(238, 94, 20, 0.28)' : 'none',
                    }}
                  >
                    {d.num}
                  </span>
                </button>
              );
            })}
          </div>

          <div style={{ fontSize: 13.5, fontWeight: 800, marginTop: 4 }}>Jadwal Belajar Hari Ini</div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {listEvents.slice(0, 4).map((ev) => {
              const c = COLOR_MAP[ev.color] || COLOR_MAP.orange;
              return (
                <motion.button
                  key={ev.id}
                  type="button"
                  whileHover={{ x: 3 }}
                  onClick={() => onNavigate(ev.target)}
                  className="d-card-soft"
                  style={{ display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', width: '100%' }}
                >
                  <div style={{ width: 36, height: 36, borderRadius: 11, background: c.bg, color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    {ev.color === 'purple' ? <Sparkles size={16} /> : <FileText size={16} />}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--d-ink)' }}>{ev.title}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--d-muted)', marginTop: 2 }}>
                      {ev.time} • {ev.subtitle}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>

          <button type="button" className="d-btn-secondary" style={{ width: '100%', marginTop: 4 }} onClick={() => onNavigate('reminder')}>
            <Plus size={15} /> Tambah Pengingat Belajar Baru
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============ D. DESKTOP CALENDAR ============ */
export function DesktopCalendar({ events, onNavigate }) {
  const [selectedDay, setSelectedDay] = useState(14);
  const [monthIdx, setMonthIdx] = useState(0);
  const months = ['Desember 2026', 'Januari 2027', 'Februari 2027'];

  const cells = [
    { d: 30, dim: true }, { d: 1 }, { d: 2 }, { d: 3 }, { d: 4 }, { d: 5 }, { d: 6 },
    { d: 7 }, { d: 8 }, { d: 9 }, { d: 10 }, { d: 11 }, { d: 12 }, { d: 13 },
    { d: 14 }, { d: 15 }, { d: 16 }, { d: 17 }, { d: 18 }, { d: 19 }, { d: 20 },
    { d: 21 }, { d: 22 }, { d: 23 }, { d: 24 }, { d: 25 }, { d: 26 }, { d: 27 },
    { d: 28 }, { d: 29 }, { d: 30 }, { d: 31 }, { d: 1, dim: true }, { d: 2, dim: true }, { d: 3, dim: true },
  ];

  const eventCountByDay = events.reduce((acc, ev) => {
    acc[ev.day] = (acc[ev.day] || 0) + 1;
    return acc;
  }, {});

  const dayEvents = events.filter((e) => e.day === selectedDay);

  return (
    <div className="d-container">
      <div className="d-hero">
        <CubeWatermark size={82} className="d-cube-float" style={{ right: 24, top: -6, opacity: 0.24 }} />
        <div>
          <div className="d-hero-eyebrow">KALENDER AKADEMIK &amp; JADWAL HARIAN</div>
          <h1 className="d-hero-title">{months[monthIdx]}</h1>
          <p className="d-hero-sub">Kelola agenda tugas, bacaan materi, sesi fokus, dan persiapan ujian</p>
        </div>
        <button type="button" className="d-btn-white" onClick={() => onNavigate('reminder')}>
          <Plus size={15} /> Tambah Agenda
        </button>
      </div>

      <div className="d-grid-2">
        {/* Left Month Grid */}
        <div className="d-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 className="d-section-title">Kalender Bulanan • {months[monthIdx]}</h2>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="d-pill" style={{ padding: 7 }} onClick={() => setMonthIdx((m) => (m + 2) % 3)} aria-label="Bulan sebelumnya">
                <ChevronLeft size={16} />
              </button>
              <button type="button" className="d-pill" style={{ padding: 7 }} onClick={() => setMonthIdx((m) => (m + 1) % 3)} aria-label="Bulan berikutnya">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', marginBottom: 10 }}>
            {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((w) => (
              <span key={w} style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--d-muted)' }}>{w}</span>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
            {cells.map((cell, i) => {
              const active = !cell.dim && selectedDay === cell.d;
              const count = !cell.dim ? eventCountByDay[cell.d] || 0 : 0;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={cell.dim}
                  onClick={() => setSelectedDay(cell.d)}
                  style={{
                    height: 62,
                    borderRadius: 14,
                    background: active ? 'var(--d-primary)' : cell.dim ? 'transparent' : 'var(--d-cream-soft)',
                    color: active ? '#fff' : 'var(--d-ink)',
                    opacity: cell.dim ? 0.32 : 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 3,
                    boxShadow: active ? 'var(--d-shadow-orange)' : 'none',
                    border: active ? 'none' : '1px solid var(--d-line)',
                  }}
                >
                  <span style={{ fontSize: 13.5, fontWeight: 800 }}>{cell.d}</span>
                  {count > 0 && (
                    <span style={{ fontSize: 9.5, fontWeight: 700, color: active ? '#FFE8D7' : 'var(--d-primary)' }}>
                      {active ? `${count} Agenda` : '•'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Selected Day List */}
        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <h2 className="d-section-title">Jadwal {selectedDay} {months[monthIdx]}</h2>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--d-muted)' }}>
              Klik agenda untuk langsung mulai belajar
            </p>
          </div>

          {dayEvents.length === 0 ? (
            <div className="d-card-soft" style={{ textAlign: 'center', padding: 24, color: 'var(--d-muted)', fontSize: 12.5 }}>
              Belum ada jadwal pada tanggal {selectedDay}. Tambahkan pengingat baru!
            </div>
          ) : (
            dayEvents.map((ev) => {
              const c = COLOR_MAP[ev.color] || COLOR_MAP.orange;
              return (
                <div key={ev.id} className="d-card-soft" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 38, height: 38, borderRadius: 11, background: c.bg, color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <FileText size={16} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 800 }}>{ev.title}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--d-muted)', marginTop: 1 }}>
                      {ev.time} • {ev.subtitle}
                    </div>
                    <span className="d-pill peach" style={{ padding: '2px 8px', fontSize: 10, marginTop: 5 }}>
                      {ev.category}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(ev.target)}
                    style={{ fontSize: 12, fontWeight: 800, color: 'var(--d-primary)' }}
                  >
                    Buka
                  </button>
                </div>
              );
            })
          )}

          <button type="button" className="d-btn-primary" style={{ width: '100%', marginTop: 6 }} onClick={() => onNavigate('reminder')}>
            <Plus size={15} /> Buat Pengingat Baru
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============ E. DESKTOP REMINDER ============ */
export function DesktopReminder({ events, onAddEvent, onToast, onNavigate }) {
  const [category, setCategory] = useState('Tugas');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState('14 Des 2026');
  const [startTime, setStartTime] = useState('19.00 WIB');
  const [endTime, setEndTime] = useState('20.00 WIB');
  const [subject, setSubject] = useState('Matematika');
  const [repeat, setRepeat] = useState('Sekali');
  const [remind, setRemind] = useState(true);

  const handleSave = (e) => {
    e.preventDefault();
    const dayMatch = date.match(/\d+/);
    const day = dayMatch ? Math.min(31, Math.max(1, Number(dayMatch[0]))) : 14;
    onAddEvent({
      id: `e-${Date.now()}`,
      day,
      date,
      title: title.trim() || `${category} ${subject}`,
      time: `${startTime.replace(' WIB', '')} - ${endTime.replace(' WIB', '')}`,
      subtitle: notes.trim() || subject,
      category,
      repeat,
      subject,
      color: category === 'Latihan' ? 'purple' : category === 'Materi' ? 'blue' : category === 'Ujian' ? 'amber' : 'orange',
      target: 'guided',
    });
    setTitle('');
    setNotes('');
    onToast('Pengingat belajar tersimpan & tersinkron ke Kalender!');
  };

  return (
    <div className="d-container">
      <div className="d-hero">
        <CubeWatermark size={82} className="d-cube-float" style={{ right: 24, top: -6, opacity: 0.24 }} />
        <div>
          <div className="d-hero-eyebrow">PENGINGAT BELAJAR &amp; DEADLINE</div>
          <h1 className="d-hero-title">Buat Pengingat</h1>
          <p className="d-hero-sub">Atur kategori tugas, jadwal mulai/selesai, mata pelajaran, dan pengulangan otomatis</p>
        </div>
      </div>

      <div className="d-grid-2">
        <form onSubmit={handleSave} className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
          <div>
            <div className="d-label">Kategori Pengingat</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['Tugas', 'Latihan', 'Materi', 'Ujian'].map((c) => (
                <button key={c} type="button" onClick={() => setCategory(c)} className={`d-pill ${category === c ? 'active' : ''}`} style={{ flex: 1 }}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="d-label" htmlFor="dr-title">Judul Pengingat</label>
            <input id="dr-title" className="d-input" placeholder="Contoh: Tugas Matematika Persamaan Linear" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div>
            <label className="d-label" htmlFor="dr-notes">Catatan Tambahan</label>
            <input id="dr-notes" className="d-input" placeholder="Kerjakan 3 soal latihan halaman 42 bareng Lentera AI" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <div className="d-grid-3">
            <div>
              <label className="d-label" htmlFor="dr-date">Tanggal</label>
              <input id="dr-date" className="d-input" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className="d-label" htmlFor="dr-start">Jam Mulai</label>
              <input id="dr-start" className="d-input" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </div>
            <div>
              <label className="d-label" htmlFor="dr-end">Jam Selesai</label>
              <input id="dr-end" className="d-input" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
          </div>

          <div className="d-grid-even">
            <div>
              <label className="d-label" htmlFor="dr-sub">Mata Pelajaran</label>
              <input id="dr-sub" className="d-input" value={subject} onChange={(e) => setSubject(e.target.value)} />
            </div>
            <div>
              <div className="d-label">Pengulangan</div>
              <div style={{ display: 'flex', gap: 6 }}>
                {['Sekali', 'Harian', 'Mingguan'].map((r) => (
                  <button key={r} type="button" onClick={() => setRepeat(r)} className={`d-pill ${repeat === r ? 'active' : ''}`} style={{ flex: 1, padding: '9px 6px' }}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="d-card-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800 }}>Ingatkan saya sebelum mulai</div>
              <div style={{ fontSize: 11.5, color: 'var(--d-muted)' }}>Notifikasi dikirim 30 menit sebelum jadwal dimulai</div>
            </div>
            <button type="button" onClick={() => setRemind((v) => !v)} className={`d-toggle ${remind ? 'on' : ''}`} aria-label="Ingatkan saya">
              <motion.span className="d-toggle-thumb" layout style={{ marginLeft: remind ? 'auto' : 0 }} />
            </button>
          </div>

          <button type="submit" className="d-btn-primary" style={{ width: '100%' }}>
            Simpan pengingat
          </button>
        </form>

        {/* Right Active Reminders List */}
        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div>
            <h2 className="d-section-title">Daftar Pengingat Aktif ({events.length})</h2>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--d-muted)' }}>Tersinkronisasi otomatis dengan Kalender Belajar</p>
          </div>
          {events.map((ev) => (
            <div key={ev.id} className="d-card-soft" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 4 }}>
                  <span className="d-pill peach" style={{ padding: '2px 8px', fontSize: 10 }}>{ev.category}</span>
                  <span style={{ fontSize: 10.5, color: 'var(--d-muted)', fontWeight: 600 }}>{ev.repeat}</span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 800 }}>{ev.title}</div>
                <div style={{ fontSize: 11.5, color: 'var(--d-muted)', marginTop: 1 }}>
                  {ev.date} • {ev.time} ({ev.subject})
                </div>
              </div>
              <button type="button" onClick={() => onNavigate('calendar')} style={{ fontSize: 12, fontWeight: 700, color: 'var(--d-primary)' }}>
                Lihat
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============ Q. DESKTOP MY TASKS ============ */
export function DesktopMyTasks({ tasks, onArchiveTask, onDeleteTask, onCompleteTask, onNavigate, onConfirm }) {
  const [filterTab, setFilterTab] = useState('all');
  const [search, setSearch] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);

  const counts = {
    all: tasks.filter((t) => t.statusTab !== 'archived').length,
    pending: tasks.filter((t) => t.statusTab === 'pending').length,
    in_progress: tasks.filter((t) => t.statusTab === 'in_progress').length,
    done: tasks.filter((t) => t.statusTab === 'done').length,
    archived: tasks.filter((t) => t.statusTab === 'archived').length,
  };

  const tabs = [
    { id: 'all', label: `Semua (${counts.all})` },
    { id: 'pending', label: `Belum selesai (${counts.pending})` },
    { id: 'in_progress', label: `Sedang dipelajari (${counts.in_progress})` },
    { id: 'done', label: `Selesai (${counts.done})` },
    { id: 'archived', label: `Arsip (${counts.archived})` },
  ];

  const visible = tasks.filter((t) => {
    const matchTab = filterTab === 'all' ? t.statusTab !== 'archived' : t.statusTab === filterTab;
    const matchQuery = !search.trim() || t.title.toLowerCase().includes(search.toLowerCase()) || t.subject.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchQuery;
  });

  return (
    <div className="d-container">
      <div className="d-hero">
        <CubeWatermark size={82} className="d-cube-float" style={{ right: 24, top: -6, opacity: 0.24 }} />
        <div>
          <div className="d-hero-eyebrow">MANAJEMEN TUGAS • TERPADU DENGAN AI</div>
          <h1 className="d-hero-title">My Tasks (Tugas Saya)</h1>
          <p className="d-hero-sub">Kelola seluruh foto tugas, status bimbingan AI, arsip, dan penghapusan aman</p>
        </div>
        <button type="button" className="d-btn-white" onClick={() => onNavigate('upload')}>
          <Upload size={15} /> Unggah Tugas
        </button>
      </div>

      {/* Filter Bar */}
      <div className="d-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {tabs.map((tb) => (
            <button key={tb.id} type="button" onClick={() => setFilterTab(tb.id)} className={`d-pill ${filterTab === tb.id ? 'active' : ''}`}>
              {tb.label}
            </button>
          ))}
        </div>
        <div style={{ position: 'relative' }}>
          <Search size={16} color="#8D8885" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            className="d-input"
            style={{ paddingLeft: 40 }}
            placeholder="Cari nama tugas, mata pelajaran, atau ringkasan materi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Tasks 2-Column Grid */}
      <div className="d-grid-even">
        {visible.map((t) => (
          <div key={t.id} className="d-card" style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span className={`d-pill ${t.subjectColor === 'blue' ? 'blue' : 'active'}`} style={{ padding: '4px 10px', fontSize: 11 }}>
                  {t.subject}
                </span>
                <span className={`d-pill ${t.statusTab === 'done' ? 'mint' : 'peach'}`} style={{ padding: '4px 10px', fontSize: 11 }}>
                  {t.status}
                </span>
                {t.badge && (
                  <span className={`d-pill ${t.badge === 'Sudah Dikuasai' ? 'mint' : 'peach'}`} style={{ padding: '4px 10px', fontSize: 11 }}>
                    {t.badge}
                  </span>
                )}
              </div>
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setOpenMenuId(openMenuId === t.id ? null : t.id)}
                  style={{ width: 32, height: 32, borderRadius: 10, display: 'grid', placeItems: 'center', background: 'var(--d-cream-soft)' }}
                  aria-label="Menu tugas"
                >
                  <MoreHorizontal size={16} />
                </button>
                {openMenuId === t.id && (
                  <div
                    className="d-card"
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 36,
                      width: 175,
                      padding: 6,
                      zIndex: 30,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 2,
                      boxShadow: '0 14px 32px rgba(72,36,17,0.16)',
                    }}
                  >
                    <button type="button" onClick={() => { setOpenMenuId(null); onNavigate(t.target); }} style={{ padding: '8px 10px', borderRadius: 8, textAlign: 'left', fontSize: 12, fontWeight: 700 }}>
                      Lanjutkan belajar
                    </button>
                    {t.statusTab !== 'done' && (
                      <button type="button" onClick={() => { setOpenMenuId(null); onCompleteTask(t.id); }} style={{ padding: '8px 10px', borderRadius: 8, textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--d-mint)' }}>
                        Tandai selesai
                      </button>
                    )}
                    {t.statusTab !== 'archived' && (
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          onConfirm({
                            title: 'Arsipkan Tugas?',
                            message: 'Memindahkan tugas ke tab Arsip tanpa menghapus data atau statistik belajar.',
                            confirmLabel: 'Ya, Arsipkan',
                            onConfirm: () => onArchiveTask(t.id),
                          });
                        }}
                        style={{ padding: '8px 10px', borderRadius: 8, textAlign: 'left', fontSize: 12, fontWeight: 700 }}
                      >
                        Arsipkan
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenuId(null);
                        onConfirm({
                          title: 'Hapus Tugas Permanen?',
                          message: 'Foto & hasil analisis AI tugas akan dihapus, namun statistik Learning Progress tetap dipertahankan.',
                          confirmLabel: 'Hapus Permanen',
                          danger: true,
                          onConfirm: () => onDeleteTask(t.id),
                        });
                      }}
                      style={{ padding: '8px 10px', borderRadius: 8, textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--d-danger)' }}
                    >
                      Hapus permanen
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--d-ink)' }}>{t.title}</h3>
              <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--d-muted)', lineHeight: 1.45 }}>{t.desc}</p>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontWeight: 700, marginBottom: 6 }}>
                <span style={{ color: 'var(--d-muted)' }}>Progres pengerjaan</span>
                <span style={{ color: t.progress === 100 ? 'var(--d-mint)' : 'var(--d-primary)' }}>{t.progress}%</span>
              </div>
              <div style={{ height: 7, borderRadius: 99, background: '#FFE7D4', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${t.progress}%`,
                    height: '100%',
                    borderRadius: 99,
                    background: t.progress === 100 ? 'var(--d-mint)' : 'var(--d-grad-btn)',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              <span style={{ fontSize: 11.5, color: 'var(--d-muted)' }}>{t.uploaded}</span>
              <button type="button" className="d-btn-primary" style={{ height: 38, padding: '0 16px', fontSize: 12 }} onClick={() => onNavigate(t.target)}>
                {t.cta} <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
