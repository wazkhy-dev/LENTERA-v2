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
  LenteraLogo,
  staggerContainer,
  fadeUpItem,
} from '../components/ui';
import {
  getTodayIso,
  formatLongHeaderDate,
  getCurrentWeekStrip,
  formatWeekStripTitle,
  buildMonthGrid,
  formatMonthYear,
  formatShortDate,
} from '../utils/dateUtils';

const COLOR_MAP = {
  orange: { bg: '#EE5E14', soft: '#FFE8D7' },
  blue: { bg: '#2F95EC', soft: '#E8F4FE' },
  purple: { bg: '#8B5CF6', soft: '#F2ECFE' },
  amber: { bg: '#F5A623', soft: '#FEF5E4' },
};

export function DashboardScreen({ profile, schedules = [], homeSummary, unreadCount, onNavigate }) {
  const weekDays = getCurrentWeekStrip();
  const [selectedIso, setSelectedIso] = useState(() => getTodayIso());

  const totalActive = homeSummary?.totalActive ?? 0;
  const completionPct = homeSummary?.completionPercent ?? 0;
  const consistencyPct = homeSummary?.consistencyPercent ?? 0;
  const priorityTask = homeSummary?.priorityTask;
  const selectedSchedules = schedules.filter((s) => s.isoDate === selectedIso);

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
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <LenteraLogo size={38} variant="elevated" />
            <div>
              <div className="hero-eyebrow">BERANDA • {formatLongHeaderDate()}</div>
              <h1 className="hero-title">Halo, {profile.name}</h1>
              <p className="hero-subtitle">
                Siap lanjut belajar hari ini? Streak {profile.streakDays ?? 0} hari • {profile.xpPoints ?? 0} XP
              </p>
            </div>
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
            <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--orange-500)' }}>{completionPct}%</span>
          </div>
          <div style={{ height: 8, borderRadius: 99, background: '#FFE7D4', overflow: 'hidden', marginBottom: 12 }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${completionPct}%` }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
              style={{
                height: '100%',
                borderRadius: 99,
                background: 'linear-gradient(90deg, #FF7A2F, #E1560C)',
              }}
            />
          </div>
          {totalActive === 0 && (
            <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 10, lineHeight: 1.4 }}>
              Belum ada tugas aktif. Foto soalmu untuk mulai dibimbing Lentera AI.
            </div>
          )}
          <button
            type="button"
            className="btn-primary"
            style={{ height: 42 }}
            onClick={() => onNavigate(totalActive === 0 ? 'upload' : priorityTask ? priorityTask.target : 'upload')}
          >
            {totalActive === 0 ? '+ Foto Tugas Pertama' : 'Mulai mengerjakan tugas'}
          </button>
        </motion.div>

        {/* Real Current Week Calendar Strip */}
        <motion.div variants={fadeUpItem} className="card">
          <div className="card-title-row">
            <h2 className="card-title">{formatWeekStripTitle(weekDays)}</h2>
            <button type="button" className="card-link" onClick={() => onNavigate('calendar')}>
              Lihat kalender
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center', marginBottom: 12 }}>
            {weekDays.map((d) => {
              const active = selectedIso === d.isoDate;
              const hasEvent = schedules.some((s) => s.isoDate === d.isoDate);
              return (
                <button
                  key={d.isoDate}
                  type="button"
                  onClick={() => setSelectedIso(d.isoDate)}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, position: 'relative' }}
                >
                  <span style={{ fontSize: 10, fontWeight: d.isToday ? 800 : 600, color: d.isToday ? 'var(--orange-500)' : 'var(--muted)' }}>
                    {d.label}
                  </span>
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
                      background: active ? 'var(--orange-500)' : d.isToday ? 'var(--orange-100)' : 'transparent',
                      color: active ? '#fff' : 'var(--ink)',
                      boxShadow: active ? '0 4px 10px rgba(238, 94, 20, 0.3)' : 'none',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {d.num}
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

          {selectedSchedules.length > 0 ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={() => onNavigate(selectedSchedules[0].target)}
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
                <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--ink)' }}>{selectedSchedules[0].title}</div>
                <div style={{ fontSize: 10.5, color: 'var(--muted)', marginTop: 1 }}>
                  {selectedSchedules[0].time} • {selectedSchedules[0].subtitle}
                </div>
              </div>
            </motion.button>
          ) : (
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={() => onNavigate('reminder', { params: { isoDate: selectedIso } })}
              className="card-soft"
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, textAlign: 'left' }}
            >
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--ink)' }}>
                  Belum ada jadwal di {formatShortDate(selectedIso)}
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--muted)', marginTop: 1 }}>
                  Ketuk untuk tambah pengingat belajar baru
                </div>
              </div>
              <span className="pill-btn peach">+ Jadwal</span>
            </motion.button>
          )}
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
            <DonutChart percent={consistencyPct} size={86} />
            <div style={{ flex: 1 }}>
              <SparklineChart weeklyBars={homeSummary?.weeklyBars} />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export function CalendarScreen({ schedules, onNavigate }) {
  const now = new Date();
  const [viewYear, setViewYear] = useState(() => now.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => now.getMonth());
  const [selectedIso, setSelectedIso] = useState(() => getTodayIso());

  const calendarCells = buildMonthGrid(viewYear, viewMonth);
  const monthTitle = formatMonthYear(viewYear, viewMonth);

  const shiftMonth = (delta) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const eventDates = new Set(schedules.map((s) => s.isoDate));
  const dayItems = schedules.filter((s) => s.isoDate === selectedIso);

  return (
    <div className="screen">
      <div className="hero-header compact" style={{ paddingBottom: 42 }}>
        <CubeWatermark size={62} style={{ top: -8, right: -8, opacity: 0.16 }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 2 }}>
          <div>
            <div className="hero-eyebrow">KALENDER</div>
            <h1 className="hero-title">{monthTitle}</h1>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn-icon-circle"
              onClick={() => shiftMonth(-1)}
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft size={17} />
            </button>
            <button
              type="button"
              className="btn-icon-circle"
              onClick={() => shiftMonth(1)}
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
            {calendarCells.map((cell) => {
              const active = selectedIso === cell.isoDate;
              const hasEvent = eventDates.has(cell.isoDate);
              return (
                <button
                  key={cell.isoDate}
                  type="button"
                  onClick={() => {
                    setSelectedIso(cell.isoDate);
                    if (cell.dim) {
                      const [yy, mm] = cell.isoDate.split('-').map(Number);
                      setViewYear(yy);
                      setViewMonth(mm - 1);
                    }
                  }}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 2,
                    opacity: cell.dim && !active ? 0.34 : 1,
                    cursor: 'pointer',
                  }}
                >
                  <motion.span
                    whileTap={{ scale: 0.85 }}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 11.5,
                      fontWeight: active || cell.isToday ? 800 : 700,
                      background: active ? 'var(--orange-500)' : cell.isToday ? 'var(--orange-100)' : 'transparent',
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
            {selectedIso === getTodayIso() ? 'Jadwal hari ini' : `Jadwal ${formatShortDate(selectedIso)}`}
          </h2>
          <button
            type="button"
            className="pill-btn peach"
            onClick={() => onNavigate('reminder', { params: { isoDate: selectedIso } })}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}
          >
            <Plus size={12} strokeWidth={2.5} /> Tambah
          </button>
        </motion.div>

        {dayItems.length === 0 ? (
          <motion.div variants={fadeUpItem} className="card" style={{ textAlign: 'center', padding: '22px 16px', color: 'var(--muted)', fontSize: 12 }}>
            Belum ada jadwal belajar pada {formatShortDate(selectedIso)}.
          </motion.div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {dayItems.map((item) => {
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
        )}
      </motion.div>
    </div>
  );
}

export function ReminderScreen({ onNavigate, onBack, onAddSchedule, onToast, params }) {
  const [category, setCategory] = useState('Tugas');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [isoDate, setIsoDate] = useState(() => params?.isoDate || getTodayIso());
  const [startTime, setStartTime] = useState('19:00');
  const [endTime, setEndTime] = useState('20:00');
  const [subject, setSubject] = useState('Matematika');
  const [repeat, setRepeat] = useState('Sekali');
  const [remind, setRemind] = useState(true);

  const cats = ['Tugas', 'Latihan', 'Materi', 'Ujian'];
  const repeats = ['Sekali', 'Harian', 'Mingguan'];

  const handleSave = async (e) => {
    e.preventDefault();
    const newItem = {
      isoDate,
      date: formatShortDate(isoDate),
      title: title.trim() || `${category} ${subject}`,
      time: `${startTime.replace(':', '.')} - ${endTime.replace(':', '.')}`,
      subtitle: notes.trim() || subject,
      detail: subject,
      category,
      repeat,
      subject,
      color: category === 'Latihan' ? 'purple' : category === 'Materi' ? 'blue' : category === 'Ujian' ? 'amber' : 'orange',
      target: 'guided',
    };
    try {
      await onAddSchedule(newItem);
    } catch (err) {
      onToast(err.message || 'Gagal menyimpan pengingat');
      return;
    }
    onToast(`Pengingat untuk ${formatShortDate(isoDate)} disimpan!`);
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

          <div>
            <label className="field-label" htmlFor="rem-date">Tanggal</label>
            <input
              id="rem-date"
              type="date"
              className="input-pill"
              value={isoDate}
              onChange={(e) => setIsoDate(e.target.value)}
              style={{ fontWeight: 700 }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label className="field-label" htmlFor="rem-start">Mulai</label>
              <input id="rem-start" type="time" className="input-pill" value={startTime} onChange={(e) => setStartTime(e.target.value)} style={{ fontWeight: 700, padding: '0 12px' }} />
            </div>
            <div>
              <label className="field-label" htmlFor="rem-end">Selesai</label>
              <input id="rem-end" type="time" className="input-pill" value={endTime} onChange={(e) => setEndTime(e.target.value)} style={{ fontWeight: 700, padding: '0 12px' }} />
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
