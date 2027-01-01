import { useCallback, useEffect, useState } from 'react';
import { useLentera } from '../context/LenteraContext.jsx';

/** Menjalankan analisis AI untuk satu tugas dan menunggu bila masih diproses. */
export function useTaskAnalysis(taskId) {
  const { analyzeTask } = useLentera();
  const [state, setState] = useState({ taskId: null, analysis: null, error: '' });

  const load = useCallback(
    async (force = false) => {
      if (!taskId) return;
      setState({ taskId, analysis: null, error: '' });
      try {
        let analysis = await analyzeTask(taskId, force);
        for (let i = 0; analysis?.status === 'processing' && i < 20; i++) {
          await new Promise((r) => setTimeout(r, 3000));
          analysis = await analyzeTask(taskId);
        }
        if (analysis?.status !== 'done') throw new Error(analysis?.error || 'Analisis belum selesai. Coba lagi.');
        setState({ taskId, analysis, error: '' });
      } catch (err) {
        setState({ taskId, analysis: null, error: err.message });
      }
    },
    [taskId, analyzeTask]
  );

  useEffect(() => {
    load();
  }, [load]);

  const current = state.taskId === taskId ? state : { analysis: null, error: '' };
  return {
    result: current.analysis?.result || null,
    error: current.error,
    loading: Boolean(taskId) && !current.analysis && !current.error,
    retry: () => load(true),
  };
}
