import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Lightbulb, Pause, Play, Timer, AlertCircle, ChevronLeft } from 'lucide-react';
import { CubeWatermark, BackButton, staggerContainer, fadeUpItem } from '../components/ui';
import { EVALUATION_QUESTIONS, GUIDED_PROBLEMS } from '../data/mockData';
import { useLentera } from '../context/LenteraContext';
import { useFocusTimer } from '../hooks/useFocusTimer';
import { useTaskAnalysis } from '../hooks/useTaskAnalysis';

export function AnalysisScreen({ onNavigate, onBack, params }) {
  const { tasks } = useLentera();
  const task = tasks.find((t) => t.id === params?.taskId) || tasks[0] || null;
  const analysis = useTaskAnalysis(task?.id);
  const result = analysis.result;
  const problemText = result?.problem_text || task?.title || 'Belum ada soal. Foto atau tambahkan tugas dulu.';
  const concepts = (result?.concepts || []).map((c, i) => ({ ...c, num: String(i + 1) }));

  return (
    <div className="screen">
      <div className="hero-header compact" style={{ paddingBottom: 38 }}>
        <CubeWatermark size={66} style={{ top: -8, right: -8, opacity: 0.18 }} />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ marginBottom: 12 }}>
            <BackButton onClick={() => onBack()} />
          </div>
          <div className="hero-eyebrow">ANALISIS TUGAS AI</div>
          <h1 className="hero-title">Pemetaan Soal</h1>
          <p className="hero-subtitle">Hasil pembacaan soal &amp; konsep yang dibutuhkan</p>
        </div>
      </div>

      <motion.div variants={staggerContainer} initial="hidden" animate="show" className="screen-body overlap-header">
        <motion.div variants={fadeUpItem} className="card">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
            <span className="tag-pill orange">{result?.subject || task?.subject || 'Umum'}</span>
          </div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink)' }}>Hasil Pembacaan Soal:</div>
          <div style={{ fontSize: 11.5, color: 'var(--muted)', marginBottom: 10 }}>
            {task?.title}
          </div>
          <div
            style={{
              background: 'var(--orange-100)',
              borderRadius: 14,
              padding: '16px 12px',
              textAlign: 'center',
              fontSize: 15,
              fontWeight: 800,
              color: 'var(--ink)',
              marginBottom: 10,
            }}
          >
            {problemText}
          </div>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--orange-600)' }}>
            {analysis.loading ? 'Lentera AI sedang membaca soal…' : analysis.error || (result ? (result.readable ? 'Siap dibimbing bertahap' : 'Foto kurang terbaca, coba foto ulang') : '')}
          </div>
        </motion.div>

        <motion.div variants={fadeUpItem} className="card">
          <h2 className="card-title" style={{ marginBottom: 3 }}>Konsep Dasar yang Dibutuhkan</h2>
          <p style={{ margin: '0 0 12px', fontSize: 11, color: 'var(--muted)' }}>
            Pahami bekal konsep ini sebelum mengerjakan:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {concepts.map((c) => (
              <motion.div key={c.num} whileHover={{ x: 3 }} className="card-soft" style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 8,
                    background: 'var(--orange-150)',
                    color: 'var(--orange-600)',
                    fontSize: 11.5,
                    fontWeight: 800,
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  {c.num}
                </span>
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--ink)' }}>{c.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{c.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={fadeUpItem} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
          {analysis.error && (
            <button type="button" className="btn-secondary" onClick={analysis.retry}>
              Coba analisis lagi
            </button>
          )}
          <button type="button" className="btn-primary" onClick={() => onNavigate('guided')}>
            Mulai Belajar Bertahap
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate('chat', { params: { initial: `Bantu aku memahami soal ini: ${problemText}`, imageUrl: task?.imageUrl?.startsWith('data:') ? task.imageUrl : null, taskId: task?.id, forceNew: true } })}
          >
            Diskusikan di Chat AI
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}

const extractX = (text) => {
  const m = text.replace(/\s+/g, '').toLowerCase().match(/x=(-?\d+)/g);
  if (!m) return null;
  return Number(m[m.length - 1].split('=')[1]);
};

export function GuidedLearningScreen({ onNavigate, onBack }) {
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [hintsShown, setHintsShown] = useState(1);
  const [status, setStatus] = useState('idle'); // idle | correct | wrong
  const problem = GUIDED_PROBLEMS[idx];
  const isLast = idx === GUIDED_PROBLEMS.length - 1;

  const check = () => {
    const x = extractX(answer);
    if (x === problem.answer) {
      setStatus('correct');
    } else {
      setStatus('wrong');
      setHintsShown((h) => Math.min(h + 1, problem.hints.length));
    }
  };

  const next = () => {
    if (isLast) {
      onNavigate('evaluation', { replace: true });
      return;
    }
    setIdx((i) => i + 1);
    setAnswer('');
    setHintsShown(1);
    setStatus('idle');
  };

  return (
    <div className="screen">
      <div className="hero-header compact" style={{ paddingBottom: 38 }}>
        <CubeWatermark size={66} style={{ top: -8, right: -8, opacity: 0.18 }} />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <BackButton onClick={() => onBack()} />
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => onNavigate('focus')}
              className="pill-btn"
              style={{ background: '#fff', border: 0, display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <Timer size={13} /> Mode Fokus
            </motion.button>
          </div>
          <div className="hero-eyebrow">PENGERJAAN TUGAS</div>
          <h1 className="hero-title">Tugas Matematika</h1>
          <p className="hero-subtitle">
            Estimasi 15 mnt • Soal {idx + 1} dari {GUIDED_PROBLEMS.length}
          </p>
        </div>
      </div>

      <div className="screen-body overlap-header">
        <AnimatePresence mode="wait">
          <motion.div
            key={problem.id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
            className="card"
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span className="tag-pill peach">Soal 0{idx + 1}</span>
              <div style={{ display: 'flex', gap: 4 }}>
                {GUIDED_PROBLEMS.map((p, i) => (
                  <span
                    key={p.id}
                    style={{
                      width: i === idx ? 18 : 7,
                      height: 7,
                      borderRadius: 99,
                      background: i <= idx ? 'var(--orange-500)' : '#F1E4DA',
                      transition: 'all 0.25s ease',
                    }}
                  />
                ))}
              </div>
            </div>
            <h2 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 800 }}>Persamaan Linear</h2>
            <p style={{ margin: '0 0 12px', fontSize: 11.5, color: 'var(--muted)', lineHeight: 1.4 }}>
              Tentukan nilai x pada persamaan berikut. Tuliskan langkah penyelesaiannya.
            </p>

            <div
              style={{
                background: 'var(--orange-100)',
                borderRadius: 14,
                padding: '15px 12px',
                textAlign: 'center',
                fontSize: 21,
                fontWeight: 800,
                marginBottom: 12,
              }}
            >
              {problem.equation}
            </div>

            <div className="card-soft" style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 800, color: 'var(--orange-600)' }}>
                  <Lightbulb size={14} />
                  <span>
                    Petunjuk Bertahap ({hintsShown}/{problem.hints.length})
                  </span>
                </div>
                {hintsShown < problem.hints.length && status !== 'correct' && (
                  <button
                    type="button"
                    onClick={() => setHintsShown((h) => h + 1)}
                    style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--orange-500)' }}
                  >
                    Petunjuk berikutnya
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 6 }}>
                <AnimatePresence initial={false}>
                  {problem.hints.slice(0, hintsShown).map((h, i) => (
                    <motion.div
                      key={h}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      style={{ overflow: 'hidden', fontSize: 11.5, color: 'var(--ink-secondary)', lineHeight: 1.4 }}
                    >
                      {i + 1}. {h}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            <label className="field-label" htmlFor="guided-ans">Jawaban kamu</label>
            <textarea
              id="guided-ans"
              rows={3}
              value={answer}
              disabled={status === 'correct'}
              onChange={(e) => {
                setAnswer(e.target.value);
                if (status === 'wrong') setStatus('idle');
              }}
              placeholder={'Tulis langkahmu, akhiri dengan x = ...'}
              style={{
                width: '100%',
                borderRadius: 14,
                border: `1px solid ${status === 'wrong' ? '#F5B7A0' : 'var(--line)'}`,
                background: 'var(--orange-50)',
                padding: '11px 13px',
                fontSize: 12,
                fontWeight: 700,
                color: 'var(--ink)',
                lineHeight: 1.6,
                resize: 'none',
                outline: 'none',
                marginBottom: 12,
              }}
            />

            <AnimatePresence mode="wait">
              {status === 'correct' && (
                <motion.div
                  key="ok"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  style={{ background: 'var(--mint-bg)', borderRadius: 14, padding: '11px 13px', color: 'var(--mint)', marginBottom: 14 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800 }}>
                    <CheckCircle2 size={15} />
                    <span>Langkah Tepat &amp; Konsep Dipahami!</span>
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 600, marginTop: 2, opacity: 0.92 }}>
                    Bagus! x = {problem.answer} sudah benar.
                  </div>
                </motion.div>
              )}
              {status === 'wrong' && (
                <motion.div
                  key="bad"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: [0, -6, 6, -3, 0] }}
                  exit={{ opacity: 0 }}
                  style={{ background: '#FFF4E5', borderRadius: 14, padding: '11px 13px', color: '#B4540A', marginBottom: 14 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800 }}>
                    <AlertCircle size={15} />
                    <span>Belum tepat, coba lagi ya</span>
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 600, marginTop: 2 }}>
                    {extractX(answer) === null
                      ? 'Tuliskan jawaban akhirmu dalam bentuk x = ...'
                      : 'Petunjuk baru sudah dibuka di atas.'}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {status === 'correct' ? (
              <button type="button" className="btn-primary" onClick={next}>
                {isLast ? 'Selesai & Cek Pemahaman' : 'Lanjut Soal Berikutnya'}
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary"
                onClick={check}
                disabled={!answer.trim()}
                style={!answer.trim() ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
              >
                Periksa Jawaban
              </button>
            )}
            <p style={{ textAlign: 'center', margin: '10px 0 0', fontSize: 10.5, color: 'var(--muted)' }}>
              AI membimbing proses berpikir, bukan jawaban instan
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function FocusModeScreen({ onNavigate, onBack, onConfirm }) {
  const timer = useFocusTimer();
  const { running, focus } = timer;
  const [mins, secs] = timer.clock.split(':');
  const size = 216;
  const stroke = 12;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const progress = timer.ratio;

  const endSession = () =>
    onConfirm({
      title: 'Akhiri sesi fokus?',
      message: 'Durasi minimal 1 menit akan dicatat, lalu lanjut ke evaluasi pemahaman singkat.',
      confirmLabel: 'Akhiri',
      onConfirm: async () => {
        await timer.finish();
        onNavigate('evaluation', { replace: true });
      },
    });

  return (
    <div
      className="screen"
      style={{
        background: 'linear-gradient(175deg, #E8540A 0%, #EE5E14 48%, #F69D68 82%, #FFE8D7 100%)',
        padding: '20px 22px 28px',
        justifyContent: 'space-between',
        color: '#fff',
      }}
    >
      <CubeWatermark size={78} style={{ top: -8, right: -8, opacity: 0.2 }} />

      <div style={{ position: 'relative', zIndex: 2 }}>
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => onBack()}
          aria-label="Kembali"
          style={{
            width: 34,
            height: 34,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.22)',
            color: '#fff',
            display: 'grid',
            placeItems: 'center',
            marginBottom: 12,
          }}
        >
          <ChevronLeft size={19} strokeWidth={2.5} />
        </motion.button>
        <h1 style={{ margin: 0, fontSize: 23, fontWeight: 800 }}>Mode Fokus</h1>
        <p style={{ margin: '4px 0 0', fontSize: 12.5, opacity: 0.9, fontWeight: 600 }}>Matematika • Soal 1 dari 3</p>
      </div>

      <div style={{ position: 'relative', display: 'grid', placeItems: 'center', margin: '10px auto' }}>
        <div
          className={running ? 'focus-pulse' : ''}
          style={{
            position: 'absolute',
            width: 248,
            height: 248,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.42), transparent 68%)',
          }}
        />
        <div
          style={{
            position: 'relative',
            width: size,
            height: size,
            borderRadius: '50%',
            background: '#fff',
            display: 'grid',
            placeItems: 'center',
            boxShadow: '0 22px 48px rgba(126, 52, 13, 0.28)',
          }}
        >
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
              strokeDasharray={`${circ * 0.2} ${circ * 0.05}`}
              animate={{ strokeDashoffset: running ? -circ * (1 - progress) : 0 }}
              transition={{ duration: 0.8, ease: 'linear' }}
            />
          </svg>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 38, fontWeight: 800, color: 'var(--ink)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>
              {mins}:{secs}
            </div>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--orange-500)', letterSpacing: '0.08em', marginTop: 2 }}>
              {running ? 'SEDANG FOKUS' : focus ? 'DIJEDA' : 'SIAP MULAI'}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, position: 'relative', zIndex: 2 }}>
        <div className="card" style={{ padding: '14px 16px' }}>
          <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--ink)', marginBottom: 4 }}>Setelah sesi</div>
          <div style={{ fontSize: 11.5, color: 'var(--muted)', lineHeight: 1.4 }}>
            Nilai fokusmu dicatat otomatis ke progres belajar dan dilanjutkan evaluasi pemahaman singkat.
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <button type="button" className="btn-primary" onClick={timer.toggle} disabled={timer.busy}>
            {running ? <Pause size={16} /> : <Play size={16} />}
            <span>{running ? 'Jeda' : focus ? 'Lanjutkan' : 'Mulai'}</span>
          </button>
          <button type="button" className="btn-secondary" style={{ color: 'var(--ink)', borderColor: 'transparent' }} onClick={endSession} disabled={!focus || timer.busy}>
            Akhiri sesi
          </button>
          {timer.error && <div role="alert" style={{ fontSize: 12, fontWeight: 800, color: 'var(--ink)', textAlign: 'center' }}>{timer.error}</div>}
        </div>
      </div>
    </div>
  );
}

export function EvaluationScreen({ onNavigate, onBack, onFinish }) {
  const [answers, setAnswers] = useState({});
  const total = EVALUATION_QUESTIONS.length;
  const answered = Object.keys(answers).length;
  const correct = EVALUATION_QUESTIONS.filter((q) => q.options.find((o) => o.id === answers[q.id])?.correct).length;
  const score = answered ? Math.round((correct / total) * 100) : 0;
  const level = score >= 80 ? 'Sangat Paham' : score >= 50 ? 'Cukup Paham' : 'Perlu Latihan Lagi';
  const allAnswered = answered === total;

  return (
    <div className="screen">
      <div className="hero-header compact" style={{ paddingBottom: 38 }}>
        <CubeWatermark size={66} style={{ top: -8, right: -8, opacity: 0.18 }} />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ marginBottom: 12 }}>
            <BackButton onClick={() => onBack()} />
          </div>
          <div className="hero-eyebrow">EVALUASI PEMAHAMAN</div>
          <h1 className="hero-title">Cek Konsep</h1>
          <p className="hero-subtitle">Matematika • Persamaan Linear Satu Variabel</p>
        </div>
      </div>

      <motion.div variants={staggerContainer} initial="hidden" animate="show" className="screen-body overlap-header">
        <motion.div
          variants={fadeUpItem}
          className="card"
          style={{ display: 'flex', alignItems: 'center', gap: 12, border: '1.5px solid rgba(238, 94, 20, 0.35)' }}
        >
          <div
            style={{
              width: 52,
              height: 48,
              borderRadius: 14,
              background: 'var(--orange-100)',
              color: 'var(--orange-500)',
              display: 'grid',
              placeItems: 'center',
              fontSize: allAnswered ? 16 : 14,
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            {allAnswered ? `${score}%` : `${answered}/${total}`}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--ink)' }}>
              {allAnswered ? `Tingkat Pemahaman: ${level}` : 'Jawab semua pertanyaan'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
              {allAnswered
                ? `${correct} dari ${total} jawaban benar`
                : 'Pilih satu jawaban di setiap pertanyaan untuk melihat hasilmu'}
            </div>
          </div>
        </motion.div>

        {EVALUATION_QUESTIONS.map((q) => {
          const chosen = answers[q.id];
          return (
            <motion.div key={q.id} variants={fadeUpItem} className="card">
              <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--orange-500)', marginBottom: 4 }}>{q.label}</div>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--ink)', lineHeight: 1.4, marginBottom: 10 }}>{q.prompt}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {q.options.map((opt) => {
                  const selected = chosen === opt.id;
                  const reveal = !!chosen;
                  let border = '1px solid var(--line)';
                  let bg = '#FBF9F7';
                  let color = 'var(--muted)';
                  if (reveal && opt.correct) {
                    border = '1.5px solid var(--mint)';
                    bg = 'var(--mint-bg)';
                    color = 'var(--mint)';
                  } else if (selected && !opt.correct) {
                    border = '1.5px solid #E8836A';
                    bg = '#FFF1EC';
                    color = '#B23A1E';
                  }
                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      whileTap={!reveal ? { scale: 0.98 } : undefined}
                      disabled={reveal}
                      onClick={() => setAnswers({ ...answers, [q.id]: opt.id })}
                      style={{
                        textAlign: 'left',
                        padding: '11px 13px',
                        borderRadius: 12,
                        fontSize: 11.5,
                        fontWeight: selected || (reveal && opt.correct) ? 800 : 600,
                        background: bg,
                        border,
                        color,
                        cursor: reveal ? 'default' : 'pointer',
                        transition: 'all 0.18s ease',
                      }}
                    >
                      {opt.text}
                    </motion.button>
                  );
                })}
                <AnimatePresence>
                  {chosen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      style={{
                        overflow: 'hidden',
                        fontSize: 10.5,
                        fontWeight: 700,
                        color: 'var(--orange-600)',
                        background: 'var(--orange-50)',
                        padding: '8px 11px',
                        borderRadius: 10,
                      }}
                    >
                      {q.explanation}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}

        <motion.div variants={fadeUpItem} style={{ marginTop: 4 }}>
          <button
            type="button"
            className="btn-primary"
            disabled={!allAnswered}
            style={!allAnswered ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
            onClick={() => {
              onFinish(score);
              onNavigate('summary', { replace: true });
            }}
          >
            {allAnswered ? 'Submit & Lihat Ringkasan Sesi' : `Jawab ${total - answered} pertanyaan lagi`}
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
