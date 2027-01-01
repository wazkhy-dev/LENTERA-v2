import { useEffect, useRef, useState } from 'react';
import { useLentera } from '../context/LenteraContext.jsx';

/** Timer Mode Fokus: status dari server, hitungan layar dari jam sejak sinkron terakhir. */
export function useFocusTimer(defaultSeconds = 25 * 60) {
  const { focus, startFocus, changeFocus, homeSummary, profile } = useLentera();
  const [now, setNow] = useState(() => Date.now());
  const [planned, setPlanned] = useState(defaultSeconds);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const finishing = useRef(null);
  const running = focus?.status === 'running';

  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [running]);

  const total = focus?.plannedSeconds ?? planned;
  const live = running ? Math.max(0, Math.floor((now - focus.syncedAt) / 1000)) : 0;
  const elapsed = focus ? Math.min(total, focus.elapsedSeconds + live) : 0;
  const remaining = total - elapsed;

  const run = async (fn) => {
    setBusy(true);
    setError('');
    try {
      return await fn();
    } catch (err) {
      setError(err.message || 'Gagal memperbarui sesi fokus.');
      return null;
    } finally {
      setBusy(false);
    }
  };

  // Waktu habis: selesaikan otomatis satu kali
  useEffect(() => {
    if (focus && running && remaining <= 0 && finishing.current !== focus.id) {
      finishing.current = focus.id;
      run(() => changeFocus('complete'));
    }
  });

  return {
    focus,
    running,
    busy,
    error,
    total,
    remaining,
    ratio: total ? remaining / total : 0,
    clock: `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`,
    planned,
    setPlanned,
    todayMinutes: homeSummary.todayMinutes,
    streakDays: profile.streakDays,
    task: homeSummary.priorityTask,
    toggle: () => run(() => (focus ? changeFocus(running ? 'pause' : 'resume') : startFocus(planned, homeSummary.priorityTask))),
    /** 'complete' bila waktu habis, 'interrupt' bila diakhiri lebih awal */
    finish: () => run(() => (focus ? changeFocus(remaining <= 0 ? 'complete' : 'interrupt') : null)),
  };
}
