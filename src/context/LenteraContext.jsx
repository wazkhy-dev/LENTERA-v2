import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  fetchBootstrapSession,
  fetchUserDataFromSupabase,
  signInAccount,
  signUpAccount,
  signInWithGoogleAccount,
  sendPasswordReset,
  signOutAccount,
  saveProfileUpdates,
  createTaskRecord,
  editTaskRecord,
  updateTaskProgressRecord,
  completeTaskRecord,
  archiveTaskRecord,
  deleteTaskRecord,
  createScheduleRecord,
  updateScheduleRecord,
  toggleScheduleCompleteRecord,
  deleteScheduleRecord,
  createAiConversationRecord,
  updateAiConversationRecord,
  deleteAiConversationRecord,
  appendAiMessageRecord,
  deductAiPointsRecord,
  computeHomeSummary,
  normalizeProfile,
} from '../services/lenteraService';
import {
  generateAiTutorReply,
  inferSubjectFromText,
  buildConversationTitle,
  isGeminiConfigured,
} from '../services/aiTutorEngine';

const LenteraContext = createContext(null);

export function LenteraProvider({ children }) {
  const [authReady, setAuthReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profile, setProfileState] = useState(() => normalizeProfile(null));
  const [tasks, setTasks] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [messagesByConv, setMessagesByConv] = useState({});
  const [activeConversationId, setActiveConversationId] = useState(null);

  const pushNotification = useCallback((notif) => {
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        unread: true,
        timeAgo: 'Baru saja • Aktivitas Belajar',
        cta: 'Buka Sekarang',
        target: 'tasks',
        ...notif,
      },
      ...prev,
    ]);
  }, []);

  const applySessionPayload = useCallback((payload) => {
    if (!payload) {
      setIsAuthenticated(false);
      setTasks([]);
      setSchedules([]);
      setSessions([]);
      setNotifications([]);
      setConversations([]);
      setMessagesByConv({});
      setActiveConversationId(null);
      return;
    }
    setProfileState(payload.profile);
    setTasks(payload.tasks || []);
    setSchedules(payload.schedules || []);
    setSessions(payload.sessions || []);
    const convs = payload.conversations || [];
    setConversations(convs);
    setMessagesByConv(payload.messagesByConv || {});
    setActiveConversationId((prev) => (prev && convs.some((c) => c.id === prev) ? prev : convs[0]?.id || null));
    setIsAuthenticated(true);
  }, []);

  useEffect(() => {
    let mounted = true;
    fetchBootstrapSession()
      .then((payload) => {
        if (mounted) {
          applySessionPayload(payload);
          setAuthReady(true);
        }
      })
      .catch(() => {
        if (mounted) setAuthReady(true);
      });

    if (!isSupabaseConfigured || !supabase) return () => { mounted = false; };

    const { data: sub } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;
      if (event === 'SIGNED_OUT' || !session?.user) {
        applySessionPayload(null);
      } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        const payload = await fetchUserDataFromSupabase(session.user);
        if (mounted) applySessionPayload(payload);
      }
    });

    return () => {
      mounted = false;
      sub?.subscription?.unsubscribe();
    };
  }, [applySessionPayload]);

  /* ============ AUTH ============ */
  const login = useCallback(async ({ identifier, password }) => {
    const payload = await signInAccount({ identifier, password });
    applySessionPayload(payload);
    return payload;
  }, [applySessionPayload]);

  const register = useCallback(async ({ name, username, email, password }) => {
    const result = await signUpAccount({ name, username, email, password });
    if (!result?.needsEmailConfirm) applySessionPayload(result);
    return result;
  }, [applySessionPayload]);

  const loginWithGoogle = useCallback(async () => {
    const result = await signInWithGoogleAccount();
    if (!result?.redirecting) applySessionPayload(result);
    return result;
  }, [applySessionPayload]);

  const resetPassword = useCallback(async (email) => sendPasswordReset(email), []);

  const logout = useCallback(async () => {
    await signOutAccount();
    applySessionPayload(null);
  }, [applySessionPayload]);

  const updateProfile = useCallback(async (nextProfileOrPatch) => {
    const merged = typeof nextProfileOrPatch === 'function' ? nextProfileOrPatch(profile) : { ...profile, ...nextProfileOrPatch };
    setProfileState(normalizeProfile(merged));
    if (isAuthenticated && profile?.id) {
      const saved = await saveProfileUpdates(profile.id, merged);
      setProfileState(saved);
      return saved;
    }
    return merged;
  }, [profile, isAuthenticated]);

  /* ============ TASKS CRUD ============ */
  const addTask = useCallback(async (taskInput) => {
    const created = await createTaskRecord(profile.id, taskInput);
    setTasks((prev) => [created, ...prev]);
    pushNotification({
      title: 'Tugas baru ditambahkan',
      shortDesc: `${created.title} (${created.subject})`,
      desc: `${created.title} (${created.subject})`,
      fullDesc: `Tugas "${created.title}" pada mata pelajaran ${created.subject} berhasil disimpan ke My Tasks.`,
      cta: 'Lihat di My Tasks',
      target: 'tasks',
    });
    return created;
  }, [profile.id, pushNotification]);

  const editTask = useCallback(async (taskId, updates) => {
    const updated = await editTaskRecord(profile.id, taskId, updates);
    if (updated) {
      setTasks((prev) => prev.map((t) => (String(t.id) === String(taskId) ? updated : t)));
    }
    return updated;
  }, [profile.id]);

  const updateTaskProgress = useCallback(async (taskId, progress) => {
    const updated = await updateTaskProgressRecord(profile.id, taskId, progress);
    if (updated) {
      setTasks((prev) => prev.map((t) => (String(t.id) === String(taskId) ? updated : t)));
    }
    return updated;
  }, [profile.id]);

  const completeTask = useCallback(async (taskId, score = 90) => {
    const res = await completeTaskRecord(profile.id, taskId, score);
    if (res?.task) {
      setTasks((prev) => prev.map((t) => (String(t.id) === String(taskId) ? res.task : t)));
      if (res.session) setSessions((prev) => [res.session, ...prev]);
      setProfileState((p) => ({
        ...p,
        xpPoints: Number(p.xpPoints || 0) + 35,
        streakDays: Math.max(1, Number(p.streakDays || 0)),
      }));
      pushNotification({
        title: 'Tugas selesai!',
        shortDesc: `${res.task.title} • +35 XP`,
        desc: `${res.task.title} • +35 XP`,
        fullDesc: `Selamat! Tugas "${res.task.title}" sudah tuntas dan tercatat ke riwayat belajarmu.`,
        cta: 'Lihat Progres Belajar',
        target: 'progress',
      });
    }
    return res?.task;
  }, [profile.id, pushNotification]);

  const archiveTask = useCallback(async (taskId, restore = false) => {
    const updated = await archiveTaskRecord(profile.id, taskId, restore);
    if (updated) {
      setTasks((prev) => prev.map((t) => (String(t.id) === String(taskId) ? updated : t)));
    }
    return updated;
  }, [profile.id]);

  const deleteTask = useCallback(async (taskId) => {
    await deleteTaskRecord(profile.id, taskId);
    setTasks((prev) => prev.filter((t) => String(t.id) !== String(taskId)));
  }, [profile.id]);

  /* ============ SCHEDULES / REMINDERS CRUD ============ */
  const addSchedule = useCallback(async (scheduleInput) => {
    const created = await createScheduleRecord(profile.id, scheduleInput);
    setSchedules((prev) => [created, ...prev]);
    pushNotification({
      title: 'Pengingat belajar dijadwalkan',
      shortDesc: `${created.title} • ${created.date} (${created.time})`,
      desc: `${created.title} • ${created.date}`,
      fullDesc: `Agenda "${created.title}" berhasil dijadwalkan pada ${created.date} pukul ${created.time}.`,
      cta: 'Buka Kalender Belajar',
      target: 'calendar',
    });
    return created;
  }, [profile.id, pushNotification]);

  const editSchedule = useCallback(async (scheduleId, updates) => {
    const updated = await updateScheduleRecord(profile.id, scheduleId, updates);
    if (updated) {
      setSchedules((prev) => prev.map((s) => (String(s.id) === String(scheduleId) ? updated : s)));
    }
    return updated;
  }, [profile.id]);

  const toggleScheduleDone = useCallback(async (scheduleId, isCompleted) => {
    const updated = await toggleScheduleCompleteRecord(profile.id, scheduleId, isCompleted);
    if (updated) {
      setSchedules((prev) => prev.map((s) => (String(s.id) === String(scheduleId) ? updated : s)));
    }
    return updated;
  }, [profile.id]);

  const deleteSchedule = useCallback(async (scheduleId) => {
    await deleteScheduleRecord(profile.id, scheduleId);
    setSchedules((prev) => prev.filter((s) => String(s.id) !== String(scheduleId)));
  }, [profile.id]);

  /* ============ LENTERA AI TUTOR CRUD ============ */
  const startNewConversation = useCallback(
    async ({ title = 'Percakapan Baru', subject = 'Matematika', mode = 'Bimbing', taskId = null } = {}) => {
      const conv = await createAiConversationRecord(profile.id, { title, subject, mode, taskId });
      setConversations((prev) => [conv, ...prev]);
      setMessagesByConv((prev) => ({ ...prev, [conv.id]: [] }));
      setActiveConversationId(conv.id);
      return conv;
    },
    [profile.id]
  );

  const changeConversationMode = useCallback(
    async (convId, mode) => {
      if (!convId) return;
      const updated = await updateAiConversationRecord(profile.id, convId, { mode });
      if (updated) {
        setConversations((prev) => prev.map((c) => (c.id === convId ? updated : c)));
      }
    },
    [profile.id]
  );

  const deleteConversation = useCallback(
    async (convId) => {
      await deleteAiConversationRecord(profile.id, convId);
      setConversations((prev) => {
        const remaining = prev.filter((c) => c.id !== convId);
        setActiveConversationId((cur) => (cur === convId ? remaining[0]?.id || null : cur));
        return remaining;
      });
      setMessagesByConv((prev) => {
        const copy = { ...prev };
        delete copy[convId];
        return copy;
      });
    },
    [profile.id]
  );

  const sendAiMessage = useCallback(
    async ({ conversationId = null, text = '', imageUrl = null, mode = 'Bimbing', taskId = null }) => {
      const cleanText = String(text || '').trim();
      if (!cleanText && !imageUrl) return null;

      let convId = conversationId;
      let currentHistory = convId ? messagesByConv[convId] || [] : [];

      if (!convId) {
        const subject = inferSubjectFromText(cleanText);
        const title = buildConversationTitle(cleanText || 'Foto Soal', mode);
        const createdConv = await createAiConversationRecord(profile.id, {
          title,
          subject,
          mode,
          taskId,
        });
        convId = createdConv.id;
        currentHistory = [];
        setConversations((prev) => [createdConv, ...prev]);
        setMessagesByConv((prev) => ({ ...prev, [convId]: [] }));
        setActiveConversationId(convId);
      } else if (currentHistory.length === 0 && cleanText) {
        // Rename empty 'Percakapan Baru' using first user prompt
        const subject = inferSubjectFromText(cleanText);
        const title = buildConversationTitle(cleanText, mode);
        const renamed = await updateAiConversationRecord(profile.id, convId, { title, subject, mode });
        if (renamed) {
          setConversations((prev) => prev.map((c) => (c.id === convId ? renamed : c)));
        }
      }

      const userMsg = await appendAiMessageRecord(profile.id, convId, {
        role: 'user',
        content: cleanText || 'Tolong bimbing aku mengerjakan foto soal ini.',
        imageUrl,
      });

      setMessagesByConv((prev) => ({
        ...prev,
        [convId]: [...(prev[convId] || []), userMsg],
      }));

      const aiReply = await generateAiTutorReply({
        userText: cleanText,
        imageDataUrl: imageUrl,
        mode,
        history: [...currentHistory, userMsg],
        profile,
      });

      const aiMsg = await appendAiMessageRecord(profile.id, convId, {
        role: 'ai',
        stepLabel: aiReply.stepLabel,
        content: aiReply.content,
      });

      setMessagesByConv((prev) => ({
        ...prev,
        [convId]: [...(prev[convId] || []), aiMsg],
      }));

      const nextPts = await deductAiPointsRecord(profile.id, 5);
      setProfileState((p) => ({ ...p, aiPoints: nextPts }));

      return {
        conversationId: convId,
        suggestions: aiReply.suggestions || [],
      };
    },
    [messagesByConv, profile]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  }, []);

  const homeSummary = useMemo(
    () => computeHomeSummary(tasks, sessions, schedules),
    [tasks, sessions, schedules]
  );

  const value = useMemo(
    () => ({
      isSupabaseConfigured,
      isGeminiConfigured,
      authReady,
      isAuthenticated,
      profile,
      setProfile: updateProfile,
      tasks,
      schedules,
      sessions,
      notifications,
      conversations,
      messagesByConv,
      activeConversationId,
      setActiveConversationId,
      markAllNotificationsRead,
      markNotificationRead,
      homeSummary,
      login,
      register,
      loginWithGoogle,
      resetPassword,
      logout,
      addTask,
      editTask,
      updateTaskProgress,
      completeTask,
      archiveTask,
      deleteTask,
      addSchedule,
      editSchedule,
      toggleScheduleDone,
      deleteSchedule,
      startNewConversation,
      changeConversationMode,
      deleteConversation,
      sendAiMessage,
    }),
    [
      authReady,
      isAuthenticated,
      profile,
      updateProfile,
      tasks,
      schedules,
      sessions,
      notifications,
      conversations,
      messagesByConv,
      activeConversationId,
      markAllNotificationsRead,
      markNotificationRead,
      homeSummary,
      login,
      register,
      loginWithGoogle,
      resetPassword,
      logout,
      addTask,
      editTask,
      updateTaskProgress,
      completeTask,
      archiveTask,
      deleteTask,
      addSchedule,
      editSchedule,
      toggleScheduleDone,
      deleteSchedule,
      startNewConversation,
      changeConversationMode,
      deleteConversation,
      sendAiMessage,
    ]
  );

  return <LenteraContext.Provider value={value}>{children}</LenteraContext.Provider>;
}

export function useLentera() {
  const ctx = useContext(LenteraContext);
  if (!ctx) throw new Error('useLentera harus digunakan di dalam LenteraProvider');
  return ctx;
}
