import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  User,
  BookOpen,
  FileText,
  Camera,
  Clock,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Plus,
} from 'lucide-react';
import {
  CubeWatermark,
  DonutChart,
  SparklineChart,
  BackButton,
  ToggleSwitch,
  staggerContainer,
  fadeUpItem,
} from '../components/ui';

const COLOR_MAP = {
  orange: { bg: '#EE5E14', soft: '#FFE8D7' },
  blue: { bg: '#2F95EC', soft: '#E8F4FE' },
  purple: { bg: '#8B5CF6', soft: '#F2ECFE' },
  amber: { bg: '#F5A623', soft: '#FEF5E4' },
};

export function DashboardScreen({ profile, unreadCount, onNavigate }) {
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

  const quickActions = [
    { label: 'Latihan', icon: FileText, target: 'chat' },
    { label: 'Materi', icon: BookOpen, target: 'ai-home' },
    { label: 'Petunjuk', icon: Camera, target: 'upload' },
    { label: 'Fokus', icon: Clock, target: 'focus' },
  ];

  return (
    <div className="screen">
      <div className="hero-header" style={{ paddingBottom: 40 }}>
        <CubeWatermark size={68} style={{ top: -8, right: -8, opacity: 0.18 }} />
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', position: 'relative', zIndex: 2 }}>
          <div>
            <div className="hero-eyebrow">BERANDA</div>
            <h1 className="hero-title">Halo, {profile.name}</h1>
            <p className="hero-subtitle">Siap lanjut belajar hari ini? Streak 5 hari!</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => onNavigate('notifications')}
              className="btn-icon-circle"
              style={{ position: 'relative' }}
              aria-label="Notifikasi"
            >
              <Bell size={17} strokeWidth={2.2} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: 6,
                    right: 7,
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: 'var(--orange-500)',
                    border: '1.5px solid #fff',
                  }}
                />
              )}
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => onNavigate('profile')}
              className="btn-icon-circle"
              aria-label="Profil"
            >
              <User size={17} strokeWidth={2.2} />
            </motion.button>
          </div>
        </div>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="screen-body overlap-header with-nav"
      >
        {/* Progress Card */}
        <motion.div variants={fadeUpItem} className="card">
          <div className="card-title-row" style={{ marginBottom: 8 }}>
            <h2 className="card-title">Penyelesaian tugas</h2>
            <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--orange-500)' }}>65%</span>
          </div>
          <div style={{ height: 8, borderRadius: 99, background: '#FFE7D4', overflow: 'hidden', marginBottom: 14 }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '65%' }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
              style={{
                height: '100%',
                borderRadius: 99,
                background: 'linear-gradient(90deg, #FF7A2F, #E1560C)',
              }}
            />
          </div>
          <button type="button" className="btn-primary" style={{ height: 42 }} onClick={() => onNavigate('guided')}>
            Mulai mengerjakan tugas
          </button>
        </motion.div>

        {/* Mini Calendar Strip */}
        <motion.div variants={fadeUpItem} className="card">
          <div className="card-title-row">
            <h2 className="card-title">Desember 2026</h2>
            <button type="button" className="card-link" onClick={() => onNavigate('calendar')}>
              Lihat kalender
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center', marginBottom: 12 }}>
            {weekDays.map((d) => {
              const active = selectedDay === d.num;
              return (
                <button
                  key={d.num}
                  type="button"
                  onClick={() => setSelectedDay(d.num)}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, position: 'relative' }}
                >
                  <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)' }}>{d.label}</span>
                  <motion.span
                    whileTap={{ scale: 0.88 }}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 11.5,
                      fontWeight: active ? 800 : 700,
                      background: active ? 'var(--orange-500)' : 'transparent',
                      color: active ? '#fff' : 'var(--ink)',
                      boxShadow: active ? '0 4px 10px rgba(238, 94, 20, 0.3)' : 'none',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {d.num}
                  </motion.span>
                </button>
              );
            })}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.985 }}
            onClick={() => onNavigate('guided')}
            className="card-soft"
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 11, textAlign: 'left' }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 11,
                background: 'var(--orange-500)',
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <FileText size={16} />
            </div>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--ink)' }}>Tugas Matematika</div>
              <div style={{ fontSize: 10.5, color: 'var(--muted)', marginTop: 1 }}>
                Hari ini, 19.00 • Persamaan Linear
              </div>
            </div>
          </motion.button>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={fadeUpItem} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
          {quickActions.map((qa) => {
            const Icon = qa.icon;
            return (
              <motion.button
                key={qa.label}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => onNavigate(qa.target)}
                className="card"
                style={{
                  padding: '11px 6px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                  borderRadius: 16,
                }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 11,
                    background: 'var(--orange-100)',
                    color: 'var(--orange-500)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Icon size={17} strokeWidth={2.2} />
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink)' }}>{qa.label}</span>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Statistics Card */}
        <motion.div variants={fadeUpItem} className="card">
          <div className="card-title-row">
            <h2 className="card-title">Statistik belajar</h2>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)' }}>Minggu ini</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <DonutChart percent={80} size={86} />
            <div style={{ flex: 1 }}>
              <SparklineChart />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export function CalendarScreen({ schedules, onNavigate }) {
  const [selectedDay, setSelectedDay] = useState(14);
  const [monthIdx, setMonthIdx] = useState(0);
  const months = ['Desember 2026', 'Januari 2027', 'Februari 2027'];

  const calendarCells = [
    { d: 30, dim: true }, { d: 1 }, { d: 2 }, { d: 3 }, { d: 4 }, { d: 5 }, { d: 6 },
    { d: 7 }, { d: 8 }, { d: 9 }, { d: 10 }, { d: 11 }, { d: 12 }, { d: 13 },
    { d: 14 }, { d: 15 }, { d: 16 }, { d: 17 }, { d: 18 }, { d: 19 }, { d: 20 },
    { d: 21 }, { d: 22 }, { d: 23 }, { d: 24 }, { d: 25 }, { d: 26 }, { d: 27 },
    { d: 28 }, { d: 29 }, { d: 30 }, { d: 31 }, { d: 1, dim: true }, { d: 2, dim: true }, { d: 3, dim: true },
  ];

  const eventDays = new Set(schedules.map((s) => s.day));
  const dayItems = schedules.filter((s) => s.day === selectedDay);
  const displayItems = dayItems.length > 0 ? dayItems : schedules.slice(0, 2);

  return (
    <div className="screen">
      <div className="hero-header compact" style={{ paddingBottom: 42 }}>
        <CubeWatermark size={62} style={{ top: -8, right: -8, opacity: 0.16 }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 2 }}>
          <div>
            <div className="hero-eyebrow">KALENDER</div>
            <h1 className="hero-title">{months[monthIdx]}</h1>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn-icon-circle"
              onClick={() => setMonthIdx((m) => (m - 1 + months.length) % months.length)}
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft size={17} />
            </button>
            <button
              type="button"
              className="btn-icon-circle"
              onClick={() => setMonthIdx((m) => (m + 1) % months.length)}
              aria-label="Bulan berikutnya"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="screen-body overlap-header with-nav"
      >
        <motion.div variants={fadeUpItem} className="card" style={{ padding: '14px 12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', marginBottom: 8 }}>
            {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((w) => (
              <span key={w} style={{ fontSize: 10, fontWeight: 700, color: 'var(--muted)' }}>{w}</span>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', rowGap: 10, textAlign: 'center' }}>
            {calendarCells.map((cell, i) => {
              const active = !cell.dim && selectedDay === cell.d;
              const hasEvent = !cell.dim && eventDays.has(cell.d);
              return (
                <button
                  key={i}
                  type="button"
                  disabled={cell.dim}
                  onClick={() => setSelectedDay(cell.d)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 2,
                    opacity: cell.dim ? 0.32 : 1,
                    cursor: cell.dim ? 'default' : 'pointer',
                  }}
                >
                  <motion.span
                    whileTap={!cell.dim ? { scale: 0.85 } : undefined}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 11.5,
                      fontWeight: active ? 800 : 700,
                      background: active ? 'var(--orange-500)' : 'transparent',
                      color: active ? '#fff' : 'var(--ink)',
                      boxShadow: active ? '0 4px 10px rgba(238,94,20,0.28)' : 'none',
                    }}
                  >
                    {cell.d}
                  </motion.span>
                  <span
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: '50%',
                      background: hasEvent && !active ? 'var(--orange-500)' : 'transparent',
                    }}
                  />
                </button>
              );
            })}
          </div>
        </motion.div>

        <motion.div variants={fadeUpItem} className="card-title-row" style={{ marginBottom: 0, padding: '0 2px' }}>
          <h2 className="card-title" style={{ fontSize: 15 }}>
            {dayItems.length > 0 ? 'Jadwal hari ini' : `Jadwal tgl ${selectedDay} Des`}
          </h2>
          <button
            type="button"
            className="pill-btn peach"
            onClick={() => onNavigate('reminder', { params: { day: selectedDay } })}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}
          >
            <Plus size={12} strokeWidth={2.5} /> Tambah
          </button>
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {displayItems.map((item) => {
            const c = COLOR_MAP[item.color] || COLOR_MAP.orange;
            return (
              <motion.button
                key={item.id}
                variants={fadeUpItem}
                whileTap={{ scale: 0.985 }}
                onClick={() => onNavigate(item.target)}
                className="card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 13px',
                  textAlign: 'left',
                  background: 'var(--orange-50)',
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 12,
                    background: c.bg,
                    color: '#fff',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  {item.color === 'purple' ? <Sparkles size={16} /> : <FileText size={16} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--ink)' }}>{item.title}</div>
                  <div style={{ fontSize: 10.5, color: 'var(--muted)', marginTop: 1 }}>
                    {item.time} • {item.subtitle}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

export function ReminderScreen({ onNavigate, onBack, onAddSchedule, onToast, params }) {
  const targetDay = params?.day || 14;
  const [category, setCategory] = useState('Tugas');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [start, setStart] = useState(`${targetDay} Des, 19.00`);
  const [end, setEnd] = useState(`${targetDay} Des, 20.00`);
  const [subject, setSubject] = useState('Matematika');
  const [repeat, setRepeat] = useState('Sekali');
  const [remind, setRemind] = useState(true);

  const cats = ['Tugas', 'Latihan', 'Materi', 'Ujian'];
  const repeats = ['Sekali', 'Harian', 'Mingguan'];

  const handleSave = (e) => {
    e.preventDefault();
    const newItem = {
      id: `s-${Date.now()}`,
      day: targetDay,
      title: title.trim() || `${category} ${subject}`,
      time: start.includes(',') ? start.split(',')[1].trim() : '19.00',
      subtitle: notes.trim() || subject,
      detail: subject,
      color: category === 'Latihan' ? 'purple' : category === 'Materi' ? 'blue' : category === 'Ujian' ? 'amber' : 'orange',
      target: 'guided',
    };
    onAddSchedule(newItem);
    onToast('Pengingat berhasil disimpan!');
    onNavigate('calendar');
  };

  return (
    <div className="screen">
      <div className="hero-header compact" style={{ paddingBottom: 38 }}>
        <CubeWatermark size={66} style={{ top: -8, right: -8, opacity: 0.18 }} />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ marginBottom: 12 }}>
            <BackButton onClick={() => onBack('calendar')} />
          </div>
          <h1 className="hero-title">Buat pengingat</h1>
          <p className="hero-subtitle">Atur jadwal tugas, latihan, dan pengulangan</p>
        </div>
      </div>

      <motion.form
        onSubmit={handleSave}
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="screen-body overlap-header"
      >
        <motion.div variants={fadeUpItem} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {cats.map((c) => {
              const active = category === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`pill-btn ${active ? 'solid' : ''}`}
                  style={{ flex: 1, textAlign: 'center', padding: '7px 6px' }}
                >
                  {c}
                </button>
              );
            })}
          </div>

          <div>
            <label className="field-label" htmlFor="rem-title">Judul</label>
            <input
              id="rem-title"
              className="input-pill"
              placeholder="Contoh: Tugas Matematika"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="rem-notes">Catatan</label>
            <input
              id="rem-notes"
              className="input-pill"
              placeholder="Tambahkan catatan bab atau soal..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label className="field-label" htmlFor="rem-start">Mulai</label>
              <input id="rem-start" className="input-pill" value={start} onChange={(e) => setStart(e.target.value)} style={{ fontWeight: 700, padding: '0 12px' }} />
            </div>
            <div>
              <label className="field-label" htmlFor="rem-end">Selesai</label>
              <input id="rem-end" className="input-pill" value={end} onChange={(e) => setEnd(e.target.value)} style={{ fontWeight: 700, padding: '0 12px' }} />
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="rem-subject">Mata pelajaran</label>
            <input id="rem-subject" className="input-pill" value={subject} onChange={(e) => setSubject(e.target.value)} style={{ fontWeight: 700 }} />
          </div>

          <div>
            <span className="field-label">Ulangi</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {repeats.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRepeat(r)}
                  className={`pill-btn ${repeat === r ? 'solid' : ''}`}
                  style={{ padding: '8px 6px' }}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div
            className="card-soft"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px' }}
          >
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 800 }}>Ingatkan saya</div>
              <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>30 menit sebelumnya</div>
            </div>
            <ToggleSwitch checked={remind} onChange={setRemind} label="Ingatkan saya" />
          </div>
        </motion.div>

        <motion.div variants={fadeUpItem} style={{ marginTop: 4 }}>
          <button type="submit" className="btn-primary">
            Simpan pengingat
          </button>
        </motion.div>
      </motion.form>
    </div>
  );
}
