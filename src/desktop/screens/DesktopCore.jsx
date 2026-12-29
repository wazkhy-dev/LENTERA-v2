import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  CheckCircle2,
  Trash2,
  Edit3,
  Bell,
} from 'lucide-react';
import { CubeWatermark, DonutChart, SparklineChart, staggerContainer, fadeUpItem } from '../../components/ui';
import {
  getTodayIso,
  formatLongHeaderDate,
  getCurrentWeekStrip,
  formatWeekStripTitle,
  buildMonthGrid,
  formatMonthYear,
  formatFullScheduleDate,
  formatShortDate,
} from '../../utils/dateUtils';

const COLOR_MAP = {
  orange: { bg: '#EE5E14', soft: '#FFE8D7' },
  blue: { bg: '#2F95EC', soft: '#E8F4FE' },
  purple: { bg: '#8B5CF6', soft: '#F2ECFE' },
  amber: { bg: '#F5A623', soft: '#FEF5E4' },
};

/* ============ C. DESKTOP DASHBOARD ============ */
export function DesktopDashboard({ profile, homeSummary, events, onNavigate }) {
  const weekDays = getCurrentWeekStrip();
  const [selectedIso, setSelectedIso] = useState(() => getTodayIso());

  const totalActive = homeSummary?.totalActive ?? 0;
  const completedCount = homeSummary?.completedCount ?? 0;
  const completionPct = homeSummary?.completionPercent ?? 0;
  const consistencyPct = homeSummary?.consistencyPercent ?? 0;
  const priorityTask = homeSummary?.priorityTask;

  const quickCards = [
    { title: 'Latihan Soal', desc: 'Bimbingan bertahap', icon: FileText, target: 'guided' },
    { title: 'Foto Tugas', desc: 'Scan kertas soal', icon: Camera, target: 'upload' },
    { title: 'Lentera AI Tutor', desc: 'Homepage Tanya AI', icon: Sparkles, target: 'ai-home' },
    { title: 'Mode Fokus', desc: 'Timer Pomodoro', icon: Clock, target: 'focus' },
  ];

  const dayEvents = events.filter((e) => e.isoDate === selectedIso);
  const todayReminders = homeSummary?.todayReminders || [];

  return (
    <div className="d-container">
      <div className="d-hero">
        <CubeWatermark size={86} className="d-cube-float" style={{ right: 24, top: -6, opacity: 0.24 }} />
        <div>
          <div className="d-hero-eyebrow">BERANDA PELAJAR • {formatLongHeaderDate()}</div>
          <h1 className="d-hero-title">Halo, {profile.name}! Siap lanjut belajar hari ini?</h1>
          <p className="d-hero-sub">
            Streak belajar {profile.streakDays ?? 0} hari • Target fokus harian {profile.dailyTargetMinutes || 45} menit • {profile.xpPoints ?? 0} XP
          </p>
        </div>
      </div>

      {todayReminders.length > 0 && (
        <div
          className="d-card-peach"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            padding: '14px 18px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bell size={17} color="#E1560C" />
            <div style={{ fontSize: 13 }}>
              <strong style={{ color: 'var(--d-deep)' }}>Pengingat Hari Ini:</strong>{' '}
              {todayReminders[0].title} ({todayReminders[0].time})
              {todayReminders.length > 1 ? ` + ${todayReminders.length - 1} agenda lainnya` : ''}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('calendar')}
            style={{ fontSize: 12, fontWeight: 800, color: 'var(--d-deep)', whiteSpace: 'nowrap' }}
          >
            Lihat Agenda →
          </button>
        </div>
      )}

      <motion.div variants={staggerContainer} initial="hidden" animate="show" className="d-grid-2">
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Progress Card */}
          <motion.div variants={fadeUpItem} className="d-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h2 className="d-section-title">
                Penyelesaian Tugas Hari Ini {totalActive > 0 ? `(${completedCount}/${totalActive} Selesai)` : ''}
              </h2>
              <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--d-primary)' }}>{completionPct}%</span>
            </div>
            <div style={{ height: 10, borderRadius: 99, background: '#FFE7D4', overflow: 'hidden', marginBottom: 14 }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completionPct}%` }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                style={{ height: '100%', borderRadius: 99, background: 'var(--d-grad-btn)' }}
              />
            </div>
            <div className="d-card-soft" style={{ fontSize: 12, fontWeight: 700, color: 'var(--d-ink-2)', marginBottom: 14 }}>
              {totalActive === 0
                ? 'Belum ada tugas aktif. Tambah tugas pertamamu di My Tasks atau pindai foto soal untuk mulai belajar!'
                : priorityTask
                  ? `Rekomendasi AI: Lanjutkan "${priorityTask.title}" (${priorityTask.progress}%) di mata pelajaran ${priorityTask.subject}.`
                  : 'Semua tugas aktifmu sudah selesai hari ini! Pertahankan semangat belajarmu.'}
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="d-btn-primary"
                onClick={() => onNavigate(totalActive === 0 ? 'tasks' : priorityTask ? priorityTask.target : 'tasks')}
              >
                {totalActive === 0 ? '+ Tambah Tugas Pertama' : priorityTask ? 'Mulai mengerjakan tugas' : 'Buka My Tasks'}
              </button>
              {totalActive > 0 && (
                <button type="button" className="d-btn-secondary" onClick={() => onNavigate('tasks')}>
                  Lihat Semua Tugas
                </button>
              )}
            </div>
          </motion.div>

          {/* 4 Quick Action Cards */}
          <motion.div variants={fadeUpItem} className="d-grid-4">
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
          </motion.div>

          {/* Weekly Statistics Card */}
          <motion.div variants={fadeUpItem} className="d-card">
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
                <DonutChart percent={consistencyPct} size={102} />
                <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--d-muted)', marginTop: 6 }}>Konsistensi Fokus</div>
              </div>
              <div style={{ flex: 1 }}>
                <SparklineChart weeklyBars={homeSummary?.weeklyBars} />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Real Current Week Strip + Selected Date Schedule */}
        <motion.div variants={fadeUpItem} className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="d-section-title">{formatWeekStripTitle(weekDays)}</h2>
            <button type="button" onClick={() => onNavigate('calendar')} style={{ fontSize: 12, fontWeight: 700, color: 'var(--d-primary)' }}>
              Buka Kalender
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center' }}>
            {weekDays.map((d) => {
              const active = selectedIso === d.isoDate;
              const hasAgenda = events.some((ev) => ev.isoDate === d.isoDate);
              return (
                <button
                  key={d.isoDate}
                  type="button"
                  onClick={() => setSelectedIso(d.isoDate)}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}
                >
                  <span style={{ fontSize: 11, fontWeight: d.isToday ? 800 : 600, color: d.isToday ? 'var(--d-primary)' : 'var(--d-muted)' }}>
                    {d.label}
                  </span>
                  <span
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 12,
                      fontWeight: 800,
                      background: active ? 'var(--d-primary)' : d.isToday ? 'var(--d-peach-soft)' : 'transparent',
                      color: active ? '#fff' : 'var(--d-ink)',
                      boxShadow: active ? '0 4px 10px rgba(238, 94, 20, 0.28)' : 'none',
                    }}
                  >
                    {d.num}
                  </span>
                  <span
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: '50%',
                      background: hasAgenda && !active ? 'var(--d-primary)' : 'transparent',
                    }}
                  />
                </button>
              );
            })}
          </div>

          <div style={{ fontSize: 13.5, fontWeight: 800, marginTop: 2 }}>
            {selectedIso === getTodayIso() ? 'Jadwal Belajar Hari Ini' : `Jadwal ${formatShortDate(selectedIso)}`}
          </div>

          {dayEvents.length === 0 ? (
            <div className="d-card-soft" style={{ textAlign: 'center', padding: '24px 16px', color: 'var(--d-muted)' }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--d-ink)', marginBottom: 4 }}>
                Belum ada jadwal belajar
              </div>
              <div style={{ fontSize: 11.5, lineHeight: 1.45 }}>
                Tambahkan pengingat tugas, latihan, atau sesi fokus untuk tanggal {formatShortDate(selectedIso)}.
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {dayEvents.map((ev) => {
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
          )}

          <button
            type="button"
            className="d-btn-secondary"
            style={{ width: '100%', marginTop: 4 }}
            onClick={() => onNavigate('reminder', { isoDate: selectedIso })}
          >
            <Plus size={15} /> Tambah Pengingat Belajar Baru
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ============ D. DESKTOP CALENDAR ============ */
export function DesktopCalendar({ events, onToggleDone, onDeleteEvent, onConfirm, onToast, onNavigate }) {
  const now = new Date();
  const [viewYear, setViewYear] = useState(() => now.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => now.getMonth());
  const [selectedIso, setSelectedIso] = useState(() => getTodayIso());

  const cells = buildMonthGrid(viewYear, viewMonth);
  const monthLabel = formatMonthYear(viewYear, viewMonth);

  const shiftMonth = (delta) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const eventCountByIso = events.reduce((acc, ev) => {
    if (ev.isoDate) acc[ev.isoDate] = (acc[ev.isoDate] || 0) + 1;
    return acc;
  }, {});

  const dayEvents = events.filter((e) => e.isoDate === selectedIso);

  return (
    <div className="d-container">
      <div className="d-hero">
        <CubeWatermark size={82} className="d-cube-float" style={{ right: 24, top: -6, opacity: 0.24 }} />
        <div>
          <div className="d-hero-eyebrow">KALENDER AKADEMIK &amp; JADWAL HARIAN</div>
          <h1 className="d-hero-title">{monthLabel}</h1>
          <p className="d-hero-sub">Kelola agenda tugas, bacaan materi, sesi fokus, dan persiapan ujian</p>
        </div>
        <button type="button" className="d-btn-white" onClick={() => onNavigate('reminder', { isoDate: selectedIso })}>
          <Plus size={15} /> Tambah Agenda
        </button>
      </div>

      <div className="d-grid-2">
        {/* Left Month Grid */}
        <div className="d-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 className="d-section-title">Kalender Bulanan • {monthLabel}</h2>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="d-pill" style={{ padding: 7 }} onClick={() => shiftMonth(-1)} aria-label="Bulan sebelumnya">
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="d-pill"
                style={{ padding: '6px 10px', fontSize: 11 }}
                onClick={() => {
                  const today = new Date();
                  setViewYear(today.getFullYear());
                  setViewMonth(today.getMonth());
                  setSelectedIso(getTodayIso());
                }}
              >
                Hari Ini
              </button>
              <button type="button" className="d-pill" style={{ padding: 7 }} onClick={() => shiftMonth(1)} aria-label="Bulan berikutnya">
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
            {cells.map((cell) => {
              const active = selectedIso === cell.isoDate;
              const count = eventCountByIso[cell.isoDate] || 0;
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
                    height: 62,
                    borderRadius: 14,
                    background: active ? 'var(--d-primary)' : cell.isToday ? 'var(--d-peach-soft)' : cell.dim ? 'transparent' : 'var(--d-cream-soft)',
                    color: active ? '#fff' : 'var(--d-ink)',
                    opacity: cell.dim && !active ? 0.36 : 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 3,
                    boxShadow: active ? 'var(--d-shadow-orange)' : 'none',
                    border: active ? 'none' : cell.isToday ? '1.5px solid var(--d-primary)' : '1px solid var(--d-line)',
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
            <h2 className="d-section-title">Jadwal {formatFullScheduleDate(selectedIso)}</h2>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--d-muted)' }}>
              {selectedIso === getTodayIso() ? 'Agenda belajar untuk hari ini' : 'Klik agenda untuk langsung mulai belajar'}
            </p>
          </div>

          {dayEvents.length === 0 ? (
            <div className="d-card-soft" style={{ textAlign: 'center', padding: 24, color: 'var(--d-muted)', fontSize: 12.5 }}>
              Belum ada jadwal pada {formatShortDate(selectedIso)}. Tambahkan pengingat baru!
            </div>
          ) : (
            dayEvents.map((ev) => {
              const c = COLOR_MAP[ev.color] || COLOR_MAP.orange;
              return (
                <div
                  key={ev.id}
                  className="d-card-soft"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    opacity: ev.isCompleted ? 0.65 : 1,
                  }}
                >
                  <button
                    type="button"
                    onClick={async () => {
                      if (onToggleDone) {
                        await onToggleDone(ev.id, !ev.isCompleted);
                        onToast?.(ev.isCompleted ? 'Agenda dibuka kembali' : 'Agenda ditandai selesai!');
                      }
                    }}
                    title={ev.isCompleted ? 'Tandai belum selesai' : 'Tandai selesai'}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 11,
                      background: ev.isCompleted ? 'var(--d-mint)' : c.bg,
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {ev.isCompleted ? <CheckCircle2 size={17} /> : <FileText size={16} />}
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 800,
                        textDecoration: ev.isCompleted ? 'line-through' : 'none',
                      }}
                    >
                      {ev.title}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--d-muted)', marginTop: 1 }}>
                      {ev.time} • {ev.subtitle}
                    </div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 5 }}>
                      <span className="d-pill peach" style={{ padding: '2px 8px', fontSize: 10 }}>
                        {ev.category}
                      </span>
                      {ev.isCompleted && (
                        <span className="d-pill mint" style={{ padding: '2px 8px', fontSize: 10 }}>
                          Selesai
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => onNavigate('reminder', { editItem: ev })}
                      style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--d-primary)' }}
                      title="Edit agenda"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onConfirm?.({
                          title: 'Hapus Agenda?',
                          message: `Hapus "${ev.title}" dari Kalender Belajar secara permanen?`,
                          confirmLabel: 'Hapus',
                          danger: true,
                          onConfirm: async () => {
                            await onDeleteEvent?.(ev.id);
                            onToast?.('Agenda dihapus dari Kalender');
                          },
                        })
                      }
                      style={{ color: 'var(--d-danger)', display: 'grid', placeItems: 'center' }}
                      aria-label="Hapus agenda"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })
          )}

          <button
            type="button"
            className="d-btn-primary"
            style={{ width: '100%', marginTop: 6 }}
            onClick={() => onNavigate('reminder', { isoDate: selectedIso })}
          >
            <Plus size={15} /> Buat Pengingat Baru
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============ E. DESKTOP REMINDER ============ */
export function DesktopReminder({
  params,
  events,
  onAddEvent,
  onEditEvent,
  onToggleDone,
  onDeleteEvent,
  onConfirm,
  onToast,
  onNavigate,
}) {
  const initialEdit = params?.editItem || null;
  const [editingId, setEditingId] = useState(() => initialEdit?.id || null);
  const [category, setCategory] = useState(() => initialEdit?.category || 'Tugas');
  const [title, setTitle] = useState(() => initialEdit?.title || '');
  const [notes, setNotes] = useState(() => initialEdit?.subtitle || '');
  const [isoDate, setIsoDate] = useState(() => initialEdit?.isoDate || params?.isoDate || getTodayIso());
  const [startTime, setStartTime] = useState(() => initialEdit?.startTime || '19:00');
  const [endTime, setEndTime] = useState(() => initialEdit?.endTime || '20:00');
  const [subject, setSubject] = useState(() => initialEdit?.subject || 'Matematika');
  const [repeat, setRepeat] = useState(() => initialEdit?.repeat || 'Sekali');
  const [remind, setRemind] = useState(() => initialEdit?.remindBefore ?? true);
  const [saving, setSaving] = useState(false);

  const loadForEdit = (ev) => {
    setEditingId(ev.id);
    setCategory(ev.category || 'Tugas');
    setTitle(ev.title || '');
    setNotes(ev.subtitle || '');
    setIsoDate(ev.isoDate || getTodayIso());
    setStartTime(ev.startTime || '19:00');
    setEndTime(ev.endTime || '20:00');
    setSubject(ev.subject || 'Matematika');
    setRepeat(ev.repeat || 'Sekali');
    setRemind(ev.remindBefore ?? true);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setNotes('');
    setIsoDate(getTodayIso());
    setStartTime('19:00');
    setEndTime('20:00');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fmtStart = startTime.replace(':', '.');
      const fmtEnd = endTime.replace(':', '.');
      const payload = {
        isoDate,
        date: formatShortDate(isoDate),
        startTime,
        endTime,
        title: title.trim() || `${category} ${subject}`,
        time: `${fmtStart} - ${fmtEnd}`,
        subtitle: notes.trim() || subject,
        category,
        repeat,
        subject,
        remindBefore: remind,
        color:
          category === 'Latihan'
            ? 'purple'
            : category === 'Materi'
              ? 'blue'
              : category === 'Ujian'
                ? 'amber'
                : 'orange',
        target: 'guided',
      };
      if (editingId && onEditEvent) {
        await onEditEvent(editingId, payload);
        onToast('Perubahan pengingat berhasil disimpan!');
      } else {
        await onAddEvent(payload);
        onToast(`Pengingat untuk ${formatShortDate(isoDate)} tersimpan ke Kalender!`);
      }
      resetForm();
    } catch (err) {
      onToast(err.message || 'Gagal menyimpan pengingat');
    } finally {
      setSaving(false);
    }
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
              <input id="dr-date" type="date" className="d-input" value={isoDate} onChange={(e) => setIsoDate(e.target.value)} />
            </div>
            <div>
              <label className="d-label" htmlFor="dr-start">Jam Mulai</label>
              <input id="dr-start" type="time" className="d-input" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </div>
            <div>
              <label className="d-label" htmlFor="dr-end">Jam Selesai</label>
              <input id="dr-end" type="time" className="d-input" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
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

          <div style={{ display: 'flex', gap: 10 }}>
            {editingId && (
              <button type="button" className="d-btn-secondary" style={{ flex: 1 }} onClick={resetForm}>
                Batal Edit
              </button>
            )}
            <button type="submit" className="d-btn-primary" style={{ flex: 2, width: '100%' }} disabled={saving}>
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan Pengingat' : 'Simpan pengingat'}
            </button>
          </div>
        </form>

        {/* Right Active Reminders List */}
        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 className="d-section-title">Daftar Pengingat ({events.length})</h2>
              <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--d-muted)' }}>Tersinkronisasi otomatis dengan Kalender Belajar</p>
            </div>
            {events.length > 0 && (
              <button type="button" onClick={() => onNavigate('calendar')} style={{ fontSize: 12, fontWeight: 700, color: 'var(--d-primary)' }}>
                Buka Kalender
              </button>
            )}
          </div>
          {events.length === 0 ? (
            <div className="d-card-soft" style={{ textAlign: 'center', padding: '28px 16px', color: 'var(--d-muted)', fontSize: 12.5 }}>
              Belum ada pengingat aktif. Buat pengingat pertamamu dari form di sebelah kiri.
            </div>
          ) : (
            events.map((ev) => (
              <div
                key={ev.id}
                className="d-card-soft"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  opacity: ev.isCompleted ? 0.65 : 1,
                  borderColor: editingId === ev.id ? 'var(--d-primary)' : undefined,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 4 }}>
                    <span className="d-pill peach" style={{ padding: '2px 8px', fontSize: 10 }}>{ev.category}</span>
                    <span style={{ fontSize: 10.5, color: 'var(--d-muted)', fontWeight: 600 }}>{ev.repeat}</span>
                    {ev.isCompleted && (
                      <span className="d-pill mint" style={{ padding: '2px 8px', fontSize: 10 }}>Selesai</span>
                    )}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 800, textDecoration: ev.isCompleted ? 'line-through' : 'none' }}>
                    {ev.title}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--d-muted)', marginTop: 1 }}>
                    {ev.date} • {ev.time} ({ev.subject})
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={async () => {
                      await onToggleDone?.(ev.id, !ev.isCompleted);
                      onToast(ev.isCompleted ? 'Pengingat diaktifkan kembali' : 'Pengingat selesai!');
                    }}
                    title={ev.isCompleted ? 'Aktifkan lagi' : 'Tandai selesai'}
                    style={{ color: ev.isCompleted ? 'var(--d-mint)' : 'var(--d-muted)', display: 'grid', placeItems: 'center' }}
                  >
                    <CheckCircle2 size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => loadForEdit(ev)}
                    title="Edit pengingat"
                    style={{ color: 'var(--d-primary)', display: 'grid', placeItems: 'center' }}
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onConfirm?.({
                        title: 'Hapus Pengingat?',
                        message: `Hapus pengingat "${ev.title}" dari database?`,
                        confirmLabel: 'Hapus',
                        danger: true,
                        onConfirm: async () => {
                          await onDeleteEvent?.(ev.id);
                          if (editingId === ev.id) resetForm();
                          onToast('Pengingat dihapus');
                        },
                      })
                    }
                    title="Hapus pengingat"
                    style={{ color: 'var(--d-danger)', display: 'grid', placeItems: 'center' }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/* ============ Q. DESKTOP MY TASKS ============ */
export function DesktopMyTasks({
  tasks,
  onAddTask,
  onEditTask,
  onUpdateProgress,
  onArchiveTask,
  onDeleteTask,
  onCompleteTask,
  onNavigate,
  onConfirm,
  onToast,
}) {
  const [filterTab, setFilterTab] = useState('all');
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('Semua');
  const [openMenuId, setOpenMenuId] = useState(null);

  // Modal Tambah / Edit Tugas
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Matematika');
  const [newDesc, setNewDesc] = useState('');
  const [newProgress, setNewProgress] = useState(0);
  const [savingTask, setSavingTask] = useState(false);

  const openCreateModal = () => {
    setEditingTaskId(null);
    setNewTitle('');
    setNewSubject('Matematika');
    setNewDesc('');
    setNewProgress(0);
    setShowAddModal(true);
  };

  const openEditModal = (t) => {
    setEditingTaskId(t.id);
    setNewTitle(t.title);
    setNewSubject(t.subject || 'Matematika');
    setNewDesc(t.desc || '');
    setNewProgress(Number(t.progress || 0));
    setShowAddModal(true);
  };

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

  const subjects = ['Semua', ...Array.from(new Set(['Matematika', 'Fisika', 'Biologi', ...tasks.map((t) => t.subject)]))];

  const visible = tasks.filter((t) => {
    const matchTab = filterTab === 'all' ? t.statusTab !== 'archived' : t.statusTab === filterTab;
    const matchSub = subjectFilter === 'Semua' || t.subject.toLowerCase() === subjectFilter.toLowerCase();
    const matchQuery =
      !search.trim() ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.subject.toLowerCase().includes(search.toLowerCase()) ||
      (t.desc || '').toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSub && matchQuery;
  });

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setSavingTask(true);
    try {
      if (editingTaskId && onEditTask) {
        await onEditTask(editingTaskId, {
          title: newTitle.trim(),
          subject: newSubject,
          desc: newDesc.trim(),
          progress: Number(newProgress) || 0,
        });
        onToast('Perubahan tugas berhasil disimpan!');
      } else {
        await onAddTask({
          title: newTitle.trim(),
          subject: newSubject,
          desc: newDesc.trim(),
          progress: Number(newProgress) || 0,
        });
        onToast('Tugas baru berhasil disimpan ke database!');
      }
      setEditingTaskId(null);
      setNewTitle('');
      setNewDesc('');
      setNewProgress(0);
      setShowAddModal(false);
    } catch (err) {
      onToast(err.message || 'Gagal menyimpan tugas');
    } finally {
      setSavingTask(false);
    }
  };

  return (
    <div className="d-container">
      <div className="d-hero">
        <CubeWatermark size={82} className="d-cube-float" style={{ right: 24, top: -6, opacity: 0.24 }} />
        <div>
          <div className="d-hero-eyebrow">MANAJEMEN TUGAS • SUPABASE + RLS AKTIF</div>
          <h1 className="d-hero-title">My Tasks (Tugas Saya)</h1>
          <p className="d-hero-sub">Kelola seluruh foto tugas, status bimbingan AI, arsip, dan penghapusan aman</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="d-btn-white" onClick={openCreateModal}>
            <Plus size={15} /> Tambah Tugas
          </button>
          <button type="button" className="d-btn-white" onClick={() => onNavigate('upload')}>
            <Upload size={15} /> Foto Soal
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="d-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {tabs.map((tb) => {
            const active = filterTab === tb.id;
            return (
              <button
                key={tb.id}
                type="button"
                onClick={() => setFilterTab(tb.id)}
                className="d-pill"
                style={{
                  position: 'relative',
                  zIndex: 1,
                  color: active ? '#fff' : 'var(--d-ink-2)',
                  background: active ? 'transparent' : 'var(--d-cream-soft)',
                  borderColor: active ? 'transparent' : 'var(--d-line)',
                }}
              >
                {active && (
                  <motion.span
                    layoutId="dTasksTabPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 999,
                      background: 'var(--d-grad-btn)',
                      zIndex: -1,
                      boxShadow: '0 4px 12px rgba(238, 94, 20, 0.24)',
                    }}
                  />
                )}
                {tb.label}
              </button>
            );
          })}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10 }}>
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
          <select
            className="d-input"
            style={{ width: 210, fontWeight: 700 }}
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            aria-label="Filter mata pelajaran"
          >
            {subjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub === 'Semua' ? 'Mapel: Semua Mata Pelajaran' : `Mapel: ${sub}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tasks 2-Column Grid */}
      <motion.div layout className="d-grid-even">
        <AnimatePresence mode="popLayout">
          {visible.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              whileHover={{ y: -3 }}
              className="d-card"
              style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 12 }}
            >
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
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenuId(null);
                        onNavigate('chat', {
                          taskId: t.id,
                          initial: `Bimbing aku mengerjakan tugas ${t.subject}: ${t.title}. ${t.desc || ''}`,
                        });
                      }}
                      style={{ padding: '8px 10px', borderRadius: 8, textAlign: 'left', fontSize: 12, fontWeight: 700 }}
                    >
                      Bahas di AI Tutor
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenuId(null);
                        openEditModal(t);
                      }}
                      style={{ padding: '8px 10px', borderRadius: 8, textAlign: 'left', fontSize: 12, fontWeight: 700 }}
                    >
                      Edit tugas
                    </button>
                    {t.statusTab !== 'done' && t.statusTab !== 'archived' && (
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          onUpdateProgress(t.id, Math.min(95, (t.progress || 0) + 25));
                          onToast('Progres pengerjaan diperbarui!');
                        }}
                        style={{ padding: '8px 10px', borderRadius: 8, textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--d-primary)' }}
                      >
                        Tambah progres (+25%)
                      </button>
                    )}
                    {t.statusTab !== 'done' && (
                      <button type="button" onClick={() => { setOpenMenuId(null); onCompleteTask(t.id); }} style={{ padding: '8px 10px', borderRadius: 8, textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--d-mint)' }}>
                        Tandai selesai
                      </button>
                    )}
                    {t.statusTab === 'archived' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          onArchiveTask(t.id, true);
                        }}
                        style={{ padding: '8px 10px', borderRadius: 8, textAlign: 'left', fontSize: 12, fontWeight: 700 }}
                      >
                        Pulihkan dari Arsip
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          onConfirm({
                            title: 'Arsipkan Tugas?',
                            message: 'Memindahkan tugas ke tab Arsip tanpa menghapus data atau statistik belajar.',
                            confirmLabel: 'Ya, Arsipkan',
                            onConfirm: () => onArchiveTask(t.id, false),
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
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${t.progress}%` }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    height: '100%',
                    borderRadius: 99,
                    background: t.progress === 100 ? 'var(--d-mint)' : 'var(--d-grad-btn)',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              <span style={{ fontSize: 11.5, color: 'var(--d-muted)' }}>{t.uploaded}</span>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                className="d-btn-primary"
                style={{ height: 38, padding: '0 16px', fontSize: 12 }}
                onClick={() => onNavigate(t.target)}
              >
                {t.cta} <ArrowRight size={14} />
              </motion.button>
            </div>
          </motion.div>
        ))}
        </AnimatePresence>
      </motion.div>

      {visible.length === 0 && (
        <div className="d-card" style={{ textAlign: 'center', padding: '36px 24px', color: 'var(--d-muted)' }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--d-ink)', marginBottom: 6 }}>Belum ada tugas pada filter ini</div>
          <div style={{ fontSize: 12.5, marginBottom: 16 }}>Tambahkan tugas baru atau ubah kata kunci pencarianmu.</div>
          <button type="button" className="d-btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={15} /> Buat Tugas Baru
          </button>
        </div>
      )}

      {/* Modal Tambah Tugas Baru */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="d-modal-backdrop"
            onClick={() => setShowAddModal(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onSubmit={handleCreateSubmit}
              onClick={(e) => e.stopPropagation()}
              className="d-modal-card"
              style={{ maxWidth: 460, display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
                {editingTaskId ? 'Edit Tugas' : 'Tambah Tugas Baru'}
              </h3>
              <div>
                <label className="d-label" htmlFor="nt-title">Judul Tugas</label>
                <input
                  id="nt-title"
                  className="d-input"
                  placeholder="Contoh: Latihan Trigonometri Dasar"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>
              <div className="d-grid-even" style={{ gap: 10 }}>
                <div>
                  <label className="d-label" htmlFor="nt-sub">Mata Pelajaran</label>
                  <select id="nt-sub" className="d-input" value={newSubject} onChange={(e) => setNewSubject(e.target.value)}>
                    {['Matematika', 'Fisika', 'Biologi', 'Kimia', 'Bahasa Inggris', 'Informatika'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="d-label" htmlFor="nt-prog">Progres Awal ({newProgress}%)</label>
                  <input
                    id="nt-prog"
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={newProgress}
                    onChange={(e) => setNewProgress(Number(e.target.value))}
                    style={{ width: '100%', marginTop: 12, accentColor: '#EE5E14' }}
                  />
                </div>
              </div>
              <div>
                <label className="d-label" htmlFor="nt-desc">Deskripsi / Catatan Soal</label>
                <textarea
                  id="nt-desc"
                  rows={3}
                  className="d-textarea"
                  placeholder="Ringkasan soal atau bab yang akan dipelajari..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
                <button type="button" className="d-btn-secondary" style={{ height: 40 }} onClick={() => setShowAddModal(false)}>
                  Batal
                </button>
                <button type="submit" className="d-btn-primary" style={{ height: 40 }} disabled={savingTask}>
                  {savingTask ? 'Menyimpan...' : 'Simpan Tugas'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
