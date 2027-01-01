import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Pause, Play, ArrowRight, Lightbulb, AlertCircle } from 'lucide-react';
import { CubeWatermark, SparkleIcon, AnimatedNumber } from '../../components/ui';
import { EVALUATION_QUESTIONS, GUIDED_PROBLEMS } from '../../data/mockData';
import { useLentera } from '../../context/LenteraContext';
import { useFocusTimer } from '../../hooks/useFocusTimer';

const DESKTOP_CONFETTI = [
  { tx: '-110px', ty: '-50px', rot: '140deg', color: '#EE5E14' },
  { tx: '108px', ty: '-46px', rot: '-120deg', color: '#FF9F5A' },
  { tx: '-74px', ty: '-82px', rot: '200deg', color: '#F5A623' },
  { tx: '78px', ty: '-78px', rot: '-180deg', color: '#0D9668' },
  { tx: '-132px', ty: '10px', rot: '90deg', color: '#FBB484' },
  { tx: '132px', ty: '14px', rot: '-90deg', color: '#8B5CF6' },
  { tx: '-40px', ty: '-95px', rot: '160deg', color: '#2F95EC' },
  { tx: '44px', ty: '-92px', rot: '-150deg', color: '#EE5E14' },
];

const extractX = (text) => {
  const m = text.replace(/\s+/g, '').toLowerCase().match(/x=(-?\d+)/g);
  if (!m) return null;
  return Number(m[m.length - 1].split('=')[1]);
};

/* ============ J. DESKTOP GUIDED LEARNING ============ */
export function DesktopGuided({ onNavigate }) {
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState('Langkah 1: 3x + 7 - 7 = 22 - 7\nLangkah 2: 3x = 15\nLangkah 3: x = 15 / 3 = 5');
  const [hintsShown, setHintsShown] = useState(2);
  const [status, setStatus] = useState('correct'); // idle | correct | wrong

  const problem = GUIDED_PROBLEMS[idx];
  const isLast = idx === GUIDED_PROBLEMS.length - 1;

  const checkAnswer = () => {
    const val = extractX(answer);
    if (val === problem.answer) {
      setStatus('correct');
    } else {
      setStatus('wrong');
      setHintsShown((h) => Math.min(h + 1, problem.hints.length));
    }
  };

  const nextProblem = () => {
    if (isLast) {
      onNavigate('evaluation');
      return;
    }
    setIdx((i) => i + 1);
    setAnswer('');
    setHintsShown(1);
    setStatus('idle');
  };

  return (
    <div className="d-container">
      <div className="d-hero">
        <CubeWatermark size={82} className="d-cube-float" style={{ right: 24, top: -6, opacity: 0.24 }} />
        <div>
          <div className="d-hero-eyebrow">GUIDED LEARNING • MATEMATIKA SMA KELAS 11</div>
          <h1 className="d-hero-title">Persamaan Linear Satu Variabel</h1>
          <p className="d-hero-sub">
            Soal {idx + 1} dari {GUIDED_PROBLEMS.length} • Estimasi 15 menit • Dibimbing bertahap oleh Lentera AI
          </p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={problem.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.24 }}
          className="d-grid-even"
        >
        {/* Left Problem + Concept + Hints */}
        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span className="d-pill peach" style={{ alignSelf: 'flex-start' }}>Soal 0{idx + 1}</span>
          <div>
            <h2 className="d-section-title" style={{ fontSize: 17 }}>Tentukan nilai x pada persamaan berikut</h2>
            <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--d-muted)' }}>
              Tuliskan langkah penyelesaiannya agar setiap tahap aljabar tervalidasi.
            </p>
          </div>

          <div style={{ background: 'var(--d-peach-soft)', borderRadius: 16, padding: '20px 14px', textAlign: 'center', fontSize: 24, fontWeight: 800 }}>
            {problem.equation}
          </div>

          <div className="d-card-soft">
            <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 4 }}>Penjelasan Konsep Dasar</div>
            <div style={{ fontSize: 12, color: 'var(--d-muted)', lineHeight: 1.5 }}>
              Bayangkan persamaan sebagai timbangan yang seimbang. Setiap operasi di ruas kiri wajib dilakukan juga di ruas kanan.
            </div>
          </div>

          <div className="d-card-soft" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--d-deep)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Lightbulb size={15} /> Petunjuk Bertahap ({hintsShown}/{problem.hints.length} Terbuka)
              </span>
              {hintsShown < problem.hints.length && (
                <button type="button" onClick={() => setHintsShown((h) => h + 1)} style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--d-primary)' }}>
                  Buka petunjuk
                </button>
              )}
            </div>
            {problem.hints.slice(0, hintsShown).map((h, i) => (
              <div key={h} style={{ background: '#fff', borderRadius: 10, padding: '9px 12px', fontSize: 12, color: 'var(--d-ink-2)', border: '1px solid var(--d-line)' }}>
                <strong>Langkah {i + 1}:</strong> {h}
              </div>
            ))}
          </div>
        </div>

        {/* Right Answer Sheet + Feedback + Focus Shortcut */}
        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 className="d-section-title">Lembar Jawaban &amp; Langkahmu</h2>
          <textarea
            rows={5}
            className="d-textarea"
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              if (status !== 'idle') setStatus('idle');
            }}
            placeholder="Tulis langkah penyelesaianmu, akhiri dengan x = ..."
          />

          {status === 'correct' && (
            <div style={{ background: 'var(--d-mint-bg)', borderRadius: 14, padding: '13px 15px', color: 'var(--d-mint)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800 }}>
                <CheckCircle2 size={16} /> Langkah Penyelesaian Tepat &amp; Terstruktur!
              </div>
              <div style={{ fontSize: 12, marginTop: 3 }}>
                Hebat! Kamu tidak langsung menebak angka, tetapi menunjukkan proses kesetaraan kedua ruas dengan benar (x = {problem.answer}).
              </div>
            </div>
          )}

          {status === 'wrong' && (
            <div style={{ background: 'var(--d-amber-bg)', borderRadius: 14, padding: '13px 15px', color: '#B4540A' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800 }}>
                <AlertCircle size={16} /> Belum tepat, coba periksa lagi
              </div>
              <div style={{ fontSize: 12, marginTop: 3 }}>
                Pastikan jawaban akhirmu ditulis dalam bentuk <strong>x = ...</strong> dan cek petunjuk baru di sebelah kiri.
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => onNavigate('focus')}
            className="d-card-peach"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left', width: '100%' }}
          >
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--d-deep)' }}>Sesi Mode Fokus Aktif</div>
              <div style={{ fontSize: 11.5, color: 'var(--d-ink-2)' }}>Waktu fokus berjalan tanpa distraksi — klik untuk buka timer</div>
            </div>
            <span style={{ fontSize: 18, fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: 'var(--d-ink)' }}>16:15</span>
          </button>

          {status === 'correct' ? (
            <button type="button" className="d-btn-primary" style={{ width: '100%' }} onClick={nextProblem}>
              {isLast ? 'Selesai & Masuk Evaluasi Pemahaman' : `Kirim & Lanjut ke Soal 0${idx + 2}`}
            </button>
          ) : (
            <button type="button" className="d-btn-primary" style={{ width: '100%' }} onClick={checkAnswer}>
              Periksa Langkah Jawaban
            </button>
          )}

          <button type="button" className="d-btn-secondary" style={{ width: '100%' }} onClick={() => onNavigate('evaluation')}>
            Selesai &amp; Masuk Evaluasi Pemahaman
          </button>
        </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ============ K. DESKTOP FOCUS MODE ============ */
export function DesktopFocus({ onNavigate, onConfirm }) {
  const presets = [
    { label: '15 mnt Singkat', sec: 15 * 60 },
    { label: '25 mnt Pomodoro', sec: 25 * 60 },
    { label: '45 mnt Intensif', sec: 45 * 60 },
  ];
  const timer = useFocusTimer();
  const { running, focus } = timer;
  const [mins, secs] = timer.clock.split(':');
  const task = focus ? { title: focus.topic, subject: focus.subject } : timer.task;
  const size = 264;
  const stroke = 14;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const ratio = timer.ratio;

  return (
    <div className="d-container">
      <div className="d-card" style={{ padding: 0, overflow: 'hidden', background: 'linear-gradient(180deg, #E8540A 0%, #EE5E14 42%, #F69D68 78%, #FFE8D7 100%)' }}>
        <div style={{ padding: '26px 30px 10px', color: '#fff', position: 'relative' }}>
          <CubeWatermark size={82} className="d-cube-float" style={{ right: 24, top: 8, opacity: 0.22 }} />
          <div className="d-hero-eyebrow">MODE FOKUS BELAJAR • POMODORO TERPADU</div>
          <h1 className="d-hero-title">Mode Fokus — {task?.subject || 'Umum'}</h1>
          <p className="d-hero-sub">{task?.title || 'Sesi fokus tanpa tugas terhubung'}</p>

          <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => timer.setPlanned(p.sec)}
                disabled={Boolean(focus)}
                style={{
                  padding: '7px 14px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 800,
                  background: timer.total === p.sec ? '#fff' : 'rgba(255,255,255,0.2)',
                  color: timer.total === p.sec ? 'var(--d-deep)' : '#fff',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="d-grid-2" style={{ padding: '26px 30px 34px', alignItems: 'center' }}>
          {/* Left Circular Timer */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, position: 'relative' }}>
            <div style={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
              <div
                className={running ? 'd-focus-pulse' : ''}
                style={{
                  position: 'absolute',
                  width: size + 44,
                  height: size + 44,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(255,255,255,0.44), transparent 68%)',
                  pointerEvents: 'none',
                }}
              />
              <div style={{ position: 'relative', width: size, height: size, borderRadius: '50%', background: '#fff', display: 'grid', placeItems: 'center', boxShadow: '0 24px 52px rgba(126, 52, 13, 0.28)' }}>
              <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#FFE7D4" strokeWidth={stroke} />
                <motion.circle
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke="#EE5E14"
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  animate={{ strokeDashoffset: circ * (1 - ratio) }}
                  transition={{ duration: 0.6, ease: 'linear' }}
                />
              </svg>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 48, fontWeight: 800, color: 'var(--d-ink)', fontVariantNumeric: 'tabular-nums' }}>
                  {mins}:{secs}
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--d-primary)', letterSpacing: '0.08em' }}>
                  {running ? 'SEDANG FOKUS BELAJAR' : focus ? 'SESI DIJEDA' : 'SIAP MULAI'}
                </div>
              </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button type="button" className="d-btn-primary" style={{ minWidth: 140 }} onClick={timer.toggle} disabled={timer.busy}>
                {running ? <Pause size={16} /> : <Play size={16} />}
                {running ? 'Jeda Sesi' : focus ? 'Lanjutkan' : 'Mulai Sesi'}
              </button>
              <button
                type="button"
                className="d-btn-white"
                style={{ minWidth: 140 }}
                disabled={!focus || timer.busy}
                onClick={() =>
                  onConfirm({
                    title: 'Akhiri sesi fokus?',
                    message: 'Durasi minimal 1 menit akan dicatat dan kamu akan masuk ke Evaluasi Konsep Belajar.',
                    confirmLabel: 'Akhiri Sesi',
                    onConfirm: async () => {
                      await timer.finish();
                      onNavigate('evaluation');
                    },
                  })
                }
              >
                Akhiri Sesi
              </button>
            </div>
            {timer.error && <div role="alert" style={{ fontSize: 12.5, fontWeight: 800 }}>{timer.error}</div>}
          </div>

          {/* Right Target Panel */}
          <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="d-section-title">Target Sesi Fokus Saat Ini</h2>
            <div className="d-card-soft">
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--d-primary)' }}>Tugas Terhubung:</div>
              <div style={{ fontSize: 14, fontWeight: 800, marginTop: 2 }}>{task?.title || 'Belum ada tugas aktif'}</div>
              <div style={{ fontSize: 11.5, color: 'var(--d-muted)', marginTop: 2 }}>{timer.task ? `Status My Tasks: ${timer.task.status} (${timer.task.progress}%)` : 'Tambahkan tugas di My Tasks'}</div>
            </div>
            <div className="d-card-soft" style={{ fontSize: 12, color: 'var(--d-muted)', lineHeight: 1.6 }}>
              <strong style={{ color: 'var(--d-ink)', display: 'block', marginBottom: 4 }}>Setelah sesi selesai</strong>
              1. Durasi fokus dicatat ke riwayat belajar.<br />
              2. Lanjut ke Evaluasi Pemahaman singkat (3 soal).<br />
              3. Ringkasan sesi memperbarui grafik Progresmu.
            </div>
            <div className="d-grid-even" style={{ gap: 10 }}>
              <div className="d-card-soft" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--d-primary)' }}>{timer.todayMinutes} mnt</div>
                <div style={{ fontSize: 11, color: 'var(--d-muted)' }}>Fokus Hari Ini</div>
              </div>
              <div className="d-card-soft" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 18, fontWeight: 800 }}>{timer.streakDays} Hari</div>
                <div style={{ fontSize: 11, color: 'var(--d-muted)' }}>Streak Fokus</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============ L. DESKTOP EVALUATION ============ */
export function DesktopEvaluation({ onNavigate, onFinish }) {
  const [answers, setAnswers] = useState({ q1: 'a', q2: 'a', q3: 'b' });
  const [reflection, setReflection] = useState('Paham langkahnya');

  const total = EVALUATION_QUESTIONS.length;
  const correct = EVALUATION_QUESTIONS.filter((q) => q.options.find((o) => o.id === answers[q.id])?.correct).length;
  const score = Math.round((correct / total) * 100);
  const mastered = score >= 75;

  return (
    <div className="d-container">
      <div className="d-hero">
        <CubeWatermark size={82} className="d-cube-float" style={{ right: 24, top: -6, opacity: 0.24 }} />
        <div>
          <div className="d-hero-eyebrow">EVALUASI PEMAHAMAN • PENENTU LABEL PENGUASAAN</div>
          <h1 className="d-hero-title">Evaluasi Konsep Belajar</h1>
          <p className="d-hero-sub">Hasil evaluasi menentukan label pemahaman tugas secara objektif (Sudah Dikuasai vs Perlu Latihan Lagi)</p>
        </div>
      </div>

      <div className="d-grid-2">
        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {EVALUATION_QUESTIONS.map((q) => {
            const chosen = answers[q.id];
            return (
              <div key={q.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--d-primary)' }}>{q.label}</div>
                <div style={{ fontSize: 14, fontWeight: 800, lineHeight: 1.4 }}>{q.prompt}</div>
                {q.options.map((opt) => {
                  const selected = chosen === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAnswers({ ...answers, [q.id]: opt.id })}
                      style={{
                        textAlign: 'left',
                        padding: '12px 14px',
                        borderRadius: 12,
                        fontSize: 12.5,
                        fontWeight: selected ? 800 : 600,
                        background: selected ? 'var(--d-peach-soft)' : 'var(--d-cream-soft)',
                        border: selected ? '1.5px solid var(--d-primary)' : '1px solid var(--d-line)',
                        color: selected ? 'var(--d-ink)' : 'var(--d-muted)',
                      }}
                    >
                      {selected ? '✓ ' : ''}{opt.text}
                    </button>
                  );
                })}
                <div style={{ background: 'var(--d-mint-bg)', color: 'var(--d-mint)', borderRadius: 10, padding: '8px 12px', fontSize: 11.5, fontWeight: 700 }}>
                  {q.explanation}
                </div>
              </div>
            );
          })}

          <div>
            <div className="d-label">Refleksi Diri Pelajar:</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['Masih butuh latihan', 'Paham langkahnya', 'Siap bantu teman!'].map((r) => (
                <button key={r} type="button" onClick={() => setReflection(r)} className={`d-pill ${reflection === r ? 'active' : ''}`}>
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Result Summary */}
        <div className="d-card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, padding: 26 }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', color: 'var(--d-muted)' }}>HASIL EVALUASI PEMAHAMAN</div>
          <div style={{ width: 126, height: 126, borderRadius: '50%', background: 'var(--d-peach-soft)', border: '6px solid var(--d-primary)', display: 'grid', placeItems: 'center', fontSize: 30, fontWeight: 800, color: 'var(--d-primary)' }}>
            {score}%
          </div>
          <span className={`d-pill ${mastered ? 'mint' : 'peach'}`}>
            {mastered ? 'Sudah Dikuasai (>= 75%)' : 'Perlu Latihan Lagi (< 75%)'}
          </span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800 }}>Tingkat Pemahaman: {mastered ? 'Sangat Paham' : 'Cukup Paham'}</div>
            <div style={{ fontSize: 12, color: 'var(--d-muted)', marginTop: 2 }}>Label ditentukan otomatis dari skor evaluasi</div>
          </div>
          <div className="d-card-soft" style={{ textAlign: 'left', width: '100%', fontSize: 11.5, lineHeight: 1.65 }}>
            • <strong style={{ color: 'var(--d-mint)' }}>Skor &gt;= 75% → Label: Sudah Dikuasai</strong><br />
            • <strong style={{ color: 'var(--d-primary)' }}>Skor &lt; 75% → Label: Perlu Latihan Lagi</strong><br />
            • Dipakai saat tugas dari sesi fokus ini kamu selesaikan
          </div>
          <button
            type="button"
            className="d-btn-primary"
            style={{ width: '100%', marginTop: 6 }}
            onClick={() => {
              onFinish(score);
              onNavigate('summary');
            }}
          >
            Lanjut ke Session Summary <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============ M. DESKTOP SESSION SUMMARY ============ */
export function DesktopSummary({ profile, score, onNavigate, onCompleteActiveTask }) {
  const { lastFocus, tasks } = useLentera();
  const minutes = lastFocus ? Math.floor(lastFocus.elapsedSeconds / 60) : 0;
  const linked = tasks.find((t) => t.id === lastFocus?.taskId && t.statusTab !== 'done');
  const shownScore = score ?? 0;
  return (
    <div className="d-container" style={{ maxWidth: 920 }}>
      <div className="d-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ background: 'linear-gradient(180deg, #FFE8D7 0%, #FFF8F3 100%)', padding: '34px 28px 26px', textAlign: 'center', position: 'relative' }}>
          <div style={{ position: 'absolute', left: '50%', top: 72, pointerEvents: 'none' }}>
            {DESKTOP_CONFETTI.map((c, idx) => (
              <span
                key={idx}
                className="d-confetti-piece"
                style={{ '--tx': c.tx, '--ty': c.ty, '--rot': c.rot, background: c.color, animationDelay: `${idx * 0.04}s` }}
              />
            ))}
          </div>
          <div className="d-orb-wrap" style={{ width: 92, height: 92 }}>
            <div className="d-orb-ring" />
            <div className="d-orb" style={{ width: 68, height: 68 }}>
              <SparkleIcon size={28} />
            </div>
          </div>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: 'var(--d-primary)', marginTop: 12 }}>
            SESSION SUMMARY • PENYELESAIAN TUGAS
          </div>
          <h1 style={{ margin: '6px 0 14px', fontSize: 28, fontWeight: 800 }}>Kerja bagus, {profile.name}! Sesi Belajarmu Tuntas</h1>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="d-pill peach">Evaluasi {shownScore}%</span>
            <span className="d-pill peach">Streak {profile.streakDays} Hari</span>
          </div>
        </div>

        <div style={{ padding: '24px 32px 30px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="d-grid-3">
            <div className="d-card-soft" style={{ textAlign: 'center', padding: 18 }}>
              <div style={{ fontSize: 11.5, color: 'var(--d-muted)', fontWeight: 700 }}>Durasi Belajar</div>
              <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}><AnimatedNumber value={minutes} suffix=" Menit" /></div>
            </div>
            <div className="d-card-soft" style={{ textAlign: 'center', padding: 18 }}>
              <div style={{ fontSize: 11.5, color: 'var(--d-muted)', fontWeight: 700 }}>Hasil Evaluasi</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--d-primary)', marginTop: 4 }}><AnimatedNumber value={shownScore} suffix="%" /></div>
            </div>
            <div className="d-card-soft" style={{ textAlign: 'center', padding: 18 }}>
              <div style={{ fontSize: 11.5, color: 'var(--d-muted)', fontWeight: 700 }}>Total XP</div>
              <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}><AnimatedNumber value={profile.xpPoints} suffix=" XP" /></div>
            </div>
          </div>

          <div className="d-card-soft">
            <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--d-primary)', letterSpacing: '0.06em' }}>MATERI YANG DIPELAJARI</div>
            <div style={{ fontSize: 14, fontWeight: 800, marginTop: 3 }}>{lastFocus ? `${lastFocus.subject} — ${lastFocus.topic}` : 'Belum ada sesi fokus pada kunjungan ini'}</div>
          </div>

          <div className="d-card-soft">
            <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 4 }}>Rekomendasi Berikutnya dari Lentera AI:</div>
            <div style={{ fontSize: 12.5, color: 'var(--d-muted)', lineHeight: 1.55 }}>
              {shownScore >= 75 ? 'Pemahamanmu sudah baik. Lanjutkan ke tugas berikutnya di My Tasks.' : 'Ulangi beberapa soal latihan bersama Lentera AI sebelum pindah topik.'}
            </div>
          </div>

          <div className="d-grid-even" style={{ gap: 12, marginTop: 6 }}>
            <button
              type="button"
              className="d-btn-primary"
              style={{ width: '100%' }}
              disabled={!linked}
              onClick={() => {
                onCompleteActiveTask(linked.id);
                onNavigate('tasks');
              }}
            >
              Selesaikan Tugas (Masuk Tab Selesai &amp; Catat Progres)
            </button>
            <button type="button" className="d-btn-secondary" style={{ width: '100%' }} onClick={() => onNavigate('progress')}>
              Lihat Grafik Learning Progress
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
