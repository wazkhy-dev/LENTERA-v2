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
  updateTaskProgressRecord,
  completeTaskRecord,
  archiveTaskRecord,
  deleteTaskRecord,
  createScheduleRecord,
  computeHomeSummary,
  normalizeProfile,
} from '../services/lenteraService';

const LenteraContext = createContext(null);

export function LenteraProvider({ children }) {
  const [authReady, setAuthReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profile, setProfileState] = useState(() => normalizeProfile(null));
  const [tasks, setTasks] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [notifications, setNotifications] = useState([]);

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
      return;
    }
    setProfileState(payload.profile);
    setTasks(payload.tasks || []);
    setSchedules(payload.schedules || []);
    setSessions(payload.sessions || []);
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

  const login = useCallback(async ({ identifier, password }) => {
    const payload = await signInAccount({ identifier, password });
    applySessionPayload(payload);
    return payload;
  }, [applySessionPayload]);

  const register = useCallback(async ({ name, username, email, password }) => {
    const result = await signUpAccount({ name, username, email, password });
    if (!result?.needsEmailConfirm) {
      applySessionPayload(result);
    }
    return result;
  }, [applySessionPayload]);

  const loginWithGoogle = useCallback(async () => {
    const result = await signInWithGoogleAccount();
    if (!result?.redirecting) {
      applySessionPayload(result);
    }
    return result;
  }, [applySessionPayload]);

  const resetPassword = useCallback(async (email) => {
    return sendPasswordReset(email);
  }, []);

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
      if (res.session) {
        setSessions((prev) => [res.session, ...prev]);
      }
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

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  }, []);

  const homeSummary = useMemo(() => computeHomeSummary(tasks, sessions), [tasks, sessions]);

  const value = useMemo(
    () => ({
      isSupabaseConfigured,
      authReady,
      isAuthenticated,
      profile,
      setProfile: updateProfile,
      tasks,
      schedules,
      sessions,
      notifications,
      markAllNotificationsRead,
      markNotificationRead,
      homeSummary,
      login,
      register,
      loginWithGoogle,
      resetPassword,
      logout,
      addTask,
      updateTaskProgress,
      completeTask,
      archiveTask,
      deleteTask,
      addSchedule,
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
      markAllNotificationsRead,
      markNotificationRead,
      homeSummary,
      login,
      register,
      loginWithGoogle,
      resetPassword,
      logout,
      addTask,
      updateTaskProgress,
      completeTask,
      archiveTask,
      deleteTask,
      addSchedule,
    ]
  );

  return <LenteraContext.Provider value={value}>{children}</LenteraContext.Provider>;
}

export function useLentera() {
  const ctx = useContext(LenteraContext);
  if (!ctx) throw new Error('useLentera harus digunakan di dalam LenteraProvider');
  return ctx;
}
