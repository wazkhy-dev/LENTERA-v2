import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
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
  sendChatRecord,
  analyzeTaskRecord,
  fetchMessagesRecord,
  fetchSessionsRecord,
  fetchProfileRecord,
  fetchNotificationsRecord,
  normalizeNotification,
  markNotificationsReadRecord,
  saveSettingsRecord,
  normalizeSettings,
  focusStartRecord,
  focusTransitionRecord,
  updatePassword,
  computeHomeSummary,
  normalizeProfile,
} from '../services/lenteraService';
import {
  inferSubjectFromText,
  buildConversationTitle,
} from '../services/aiTutorEngine';
import {
  getDeviceNotificationPermission,
  isDeviceNotifEnabledPref,
  registerLenteraServiceWorker,
  syncWebPushSubscription,
  seedSeenNotificationIds,
  showDeviceNotification,
  enableDeviceNotifications,
  disableDeviceNotifications,
} from '../services/deviceNotificationService';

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
  const [settings, setSettings] = useState(() => normalizeSettings(null));
  const [focus, setFocus] = useState(null);
  const [lastFocus, setLastFocus] = useState(null);
  const [recovering, setRecovering] = useState(false);
  const [dataError, setDataError] = useState('');
  const [deviceNotifPermission, setDeviceNotifPermission] = useState(() => getDeviceNotificationPermission());
  const [deviceNotifEnabled, setDeviceNotifEnabled] = useState(
    () => getDeviceNotificationPermission() === 'granted' && isDeviceNotifEnabledPref()
  );
  const loadedUserRef = useRef(null);
  const profileTimer = useRef(null);
  const sendingRef = useRef(false);
  const pendingSaveRef = useRef(null);

  const applySessionPayload = useCallback((payload) => {
    if (!payload) {
      loadedUserRef.current = null;
      clearTimeout(profileTimer.current);
      pendingSaveRef.current = null;
      setSettings(normalizeSettings(null));
      setFocus(null);
      setLastFocus(null);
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
    loadedUserRef.current = payload.profile.id;
    setDataError('');
    const initialNotifs = payload.notifications || [];
    seedSeenNotificationIds(initialNotifs.map((n) => n.id));
    setNotifications(initialNotifs);
    setSettings(payload.settings || normalizeSettings(null));
    setFocus(payload.focus || null);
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
    const fail = (err) => {
      console.error('Gagal memuat data:', err);
      if (mounted) setDataError(`Gagal memuat data: ${err.message || 'coba muat ulang.'}`);
    };
    fetchBootstrapSession()
      .then((payload) => {
        if (mounted) applySessionPayload(payload);
      })
      .catch(fail)
      .finally(() => mounted && setAuthReady(true));

    if (!isSupabaseConfigured || !supabase) return () => { mounted = false; };

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      if (event === 'SIGNED_OUT' || !session?.user) {
        applySessionPayload(null);
      } else if (event === 'SIGNED_IN' && loadedUserRef.current !== session.user.id) {
        // Ditunda: memanggil Supabase langsung di dalam callback auth bisa membuat macet.
        setTimeout(() => {
          fetchUserDataFromSupabase(session.user)
            .then((payload) => mounted && applySessionPayload(payload))
            .catch(fail);
        }, 0);
      }
    });

    return () => {
      mounted = false;
      sub?.subscription?.unsubscribe();
    };
  }, [applySessionPayload]);

  const deliverNewNotifications = useCallback((nextList) => {
    setNotifications(nextList);
    for (const item of nextList) {
      if (item.unread) {
        showDeviceNotification({
          id: item.id,
          title: item.title,
          body: item.desc || item.shortDesc || '',
          target: item.target || 'notifications',
        });
      }
    }
  }, []);

  // Daftarkan Service Worker PWA & sinkronkan langganan Web Push bila sudah diizinkan
  useEffect(() => {
    registerLenteraServiceWorker().then((reg) => {
      if (isAuthenticated && profile.id && getDeviceNotificationPermission() === 'granted' && isDeviceNotifEnabledPref()) {
        syncWebPushSubscription(profile.id, reg);
      }
    });
  }, [isAuthenticated, profile.id]);

  // Pengingat dicek tiap menit + dengarkan INSERT Realtime Supabase agar langsung pop-up ke layar device
  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const t = setInterval(() => {
      fetchNotificationsRecord(profile.id).then(deliverNewNotifications).catch(() => {});
    }, 60000);

    let channel = null;
    if (isSupabaseConfigured && supabase && profile.id) {
      channel = supabase
        .channel(`lentera-device-notifs-${profile.id}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'notifications',
            filter: `user_id=eq.${profile.id}`,
          },
          (payload) => {
            if (!payload?.new) return;
            const item = normalizeNotification(payload.new);
            setNotifications((prev) => (prev.some((x) => x.id === item.id) ? prev : [item, ...prev]));
            if (item.unread) {
              showDeviceNotification({
                id: item.id,
                title: item.title,
                body: item.desc || item.shortDesc || '',
                target: item.target || 'notifications',
              });
            }
          }
        )
        .subscribe();
    }

    return () => {
      clearInterval(t);
      if (channel && supabase) supabase.removeChannel(channel);
    };
  }, [isAuthenticated, profile.id, deliverNewNotifications]);

  // Pesan dimuat per percakapan
  useEffect(() => {
    if (!isAuthenticated || !activeConversationId || messagesByConv[activeConversationId]) return;
    const id = activeConversationId;
    fetchMessagesRecord(profile.id, id)
      .then((list) => setMessagesByConv((prev) => (prev[id] ? prev : { ...prev, [id]: list })))
      .catch((err) => console.error('Gagal memuat pesan:', err));
  }, [isAuthenticated, activeConversationId, messagesByConv, profile.id]);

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
    clearTimeout(profileTimer.current);
    await pendingSaveRef.current?.();
    await signOutAccount();
    applySessionPayload(null);
  }, [applySessionPayload]);

  const updateProfile = useCallback((nextProfileOrPatch) => {
    setProfileState((current) => {
      const merged = typeof nextProfileOrPatch === 'function' ? nextProfileOrPatch(current) : { ...current, ...nextProfileOrPatch };
      const next = normalizeProfile({ ...merged, last_active_date: undefined });
      if (loadedUserRef.current) {
        clearTimeout(profileTimer.current);
        const userId = current.id;
        pendingSaveRef.current = () => {
          pendingSaveRef.current = null;
          setDataError('');
          return saveProfileUpdates(userId, next).catch((err) => setDataError(`Profil gagal disimpan: ${err.message}`));
        };
        profileTimer.current = setTimeout(() => pendingSaveRef.current?.(), 700);
      }
      return next;
    });
  }, []);

  const updateSettings = useCallback(async (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    try {
      await saveSettingsRecord(profile.id, next);
    } catch (err) {
      setSettings(settings);
      throw err;
    }
  }, [settings, profile.id]);

  const changePassword = useCallback(async (password) => {
    await updatePassword(password);
    setRecovering(false);
  }, []);

  const refreshActivity = useCallback(async () => {
    const [nextSessions, nextProfile, nextNotifs] = await Promise.all([
      fetchSessionsRecord(profile.id),
      fetchProfileRecord(profile.id),
      fetchNotificationsRecord(profile.id),
    ]);
    setSessions(nextSessions);
    setProfileState(nextProfile);
    deliverNewNotifications(nextNotifs);
  }, [profile.id, deliverNewNotifications]);

  const refreshNotifications = useCallback(() => {
    fetchNotificationsRecord(profile.id).then(deliverNewNotifications).catch(() => {});
  }, [profile.id, deliverNewNotifications]);

  const toggleDeviceNotifications = useCallback(
    async (enable) => {
      if (enable) {
        const perm = await enableDeviceNotifications(profile.id);
        setDeviceNotifPermission(perm);
        setDeviceNotifEnabled(perm === 'granted');
        return true;
      }
      await disableDeviceNotifications(profile.id);
      setDeviceNotifPermission(getDeviceNotificationPermission());
      setDeviceNotifEnabled(false);
      return false;
    },
    [profile.id]
  );

  const sendTestDeviceNotification = useCallback(async () => {
    if (getDeviceNotificationPermission() !== 'granted' || !deviceNotifEnabled) {
      const perm = await enableDeviceNotifications(profile.id);
      setDeviceNotifPermission(perm);
      setDeviceNotifEnabled(perm === 'granted');
      return true;
    }
    return showDeviceNotification({
      title: 'Tes Notifikasi Lentera',
      body: 'Berhasil! Pengingat jadwal belajar, tugas, dan Mode Fokus akan muncul seperti ini di layar perangkatmu.',
      target: 'notifications',
      tag: `lentera-test-${Date.now()}`,
      force: true,
      renotify: true,
    });
  }, [deviceNotifEnabled, profile.id]);

  /* ============ MODE FOKUS ============ */
  const startFocus = useCallback(async (plannedSeconds, task = null) => {
    const next = await focusStartRecord(profile.id, plannedSeconds, task);
    setFocus(next);
    return next;
  }, [profile.id]);

  const changeFocus = useCallback(async (action) => {
    if (!focus) return null;
    const next = await focusTransitionRecord(profile.id, focus.id, action);
    if (action === 'complete' || action === 'interrupt') {
      if (action === 'complete') {
        showDeviceNotification({
          id: `focus-done-${focus.id}`,
          title: 'Sesi Fokus Selesai!',
          body: `${next?.topic || 'Sesi Fokus'} (${next?.subject || 'Belajar'}) telah tuntas. Istirahat sejenak atau cek ringkasanmu!`,
          target: 'summary',
          renotify: true,
        });
      }
      setFocus(null);
      setLastFocus(next);
      await refreshActivity();
    } else {
      setFocus(next);
    }
    return next;
  }, [focus, profile.id, refreshActivity]);

  /* ============ TASKS CRUD ============ */
  const addTask = useCallback(async (taskInput) => {
    const created = await createTaskRecord(profile.id, taskInput);
    setTasks((prev) => [created, ...prev]);
    refreshNotifications();
    return created;
  }, [profile.id, refreshNotifications]);

  const completeTask = useCallback(async (taskId, score = null) => {
    const res = await completeTaskRecord(profile.id, taskId, score);
    setTasks((prev) => prev.map((t) => (String(t.id) === String(taskId) ? res.task : t)));
    if (res.session) setSessions((prev) => [res.session, ...prev]);
    setProfileState(res.profile);
    refreshNotifications();
    return res.task;
  }, [profile.id, refreshNotifications]);

  const editTask = useCallback(async (taskId, updates) => {
    const updated = await editTaskRecord(profile.id, taskId, updates);
    if (updated) {
      setTasks((prev) => prev.map((t) => (String(t.id) === String(taskId) ? updated : t)));
      if (updated.statusTab === 'done') await completeTask(taskId);
    }
    return updated;
  }, [profile.id, completeTask]);

  const updateTaskProgress = useCallback(async (taskId, progress) => {
    if (Number(progress) >= 100) return completeTask(taskId);
    const updated = await updateTaskProgressRecord(profile.id, taskId, progress);
    if (updated) {
      setTasks((prev) => prev.map((t) => (String(t.id) === String(taskId) ? updated : t)));
    }
    return updated;
  }, [profile.id, completeTask]);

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
    refreshNotifications();
    return created;
  }, [profile.id, refreshNotifications]);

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
      if ((!cleanText && !imageUrl) || sendingRef.current) return null;
      sendingRef.current = true;
      try {
        let convId = conversationId;
        let history = convId ? messagesByConv[convId] || (await fetchMessagesRecord(profile.id, convId)) : [];

        if (!convId) {
          const created = await createAiConversationRecord(profile.id, {
            title: buildConversationTitle(cleanText || 'Foto Soal', mode),
            subject: inferSubjectFromText(cleanText),
            mode,
            taskId,
          });
          convId = created.id;
          history = [];
          setConversations((prev) => [created, ...prev]);
          setMessagesByConv((prev) => ({ ...prev, [convId]: [] }));
          setActiveConversationId(convId);
        } else if (history.length === 0 && cleanText) {
          const renamed = await updateAiConversationRecord(profile.id, convId, {
            title: buildConversationTitle(cleanText, mode),
            subject: inferSubjectFromText(cleanText),
            mode,
          });
          if (renamed) setConversations((prev) => prev.map((c) => (c.id === convId ? renamed : c)));
        }

        const optimisticKey = `opt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const optimisticUserMsg = {
          id: optimisticKey,
          animKey: optimisticKey,
          conversationId: convId,
          role: 'user',
          step: null,
          text: cleanText || 'Tolong bimbing aku mengerjakan foto soal ini.',
          imageUrl: imageUrl || null,
          createdAt: new Date().toISOString(),
          isFresh: true,
        };
        setMessagesByConv((prev) => ({
          ...prev,
          [convId]: [...(prev[convId] || history), optimisticUserMsg],
        }));

        try {
          const startedAt = Date.now();
          const res = await sendChatRecord(profile.id, {
            conversationId: convId,
            text: cleanText,
            imageUrl,
            mode,
            requestId: crypto.randomUUID(),
            profile,
            history,
          });
          // Di mode demo lokal, beri jeda singkat agar animasi typing AI sempat tampil alami
          if (!isSupabaseConfigured) {
            const elapsed = Date.now() - startedAt;
            if (elapsed < 650) {
              await new Promise((r) => setTimeout(r, 650 - elapsed));
            }
          }
          const decorated = (res.messages || []).map((msg) =>
            msg.role === 'user'
              ? { ...msg, animKey: optimisticKey, isFresh: true }
              : { ...msg, animKey: msg.id, isFresh: true, isNewAiReply: true }
          );
          setMessagesByConv((prev) => {
            const withoutOpt = (prev[convId] || history).filter((m) => m.id !== optimisticKey);
            return { ...prev, [convId]: [...withoutOpt, ...decorated] };
          });
          setProfileState((p) => ({ ...p, aiPoints: res.aiPoints }));
          return { conversationId: convId, suggestions: res.suggestions || [] };
        } catch (err) {
          setMessagesByConv((prev) => ({
            ...prev,
            [convId]: (prev[convId] || history).filter((m) => m.id !== optimisticKey),
          }));
          throw err;
        }
      } finally {
        sendingRef.current = false;
      }
    },
    [messagesByConv, profile]
  );

  const analyzeTask = useCallback(async (taskId, force = false) => {
    const res = await analyzeTaskRecord(taskId, force);
    if (res.aiPoints != null) setProfileState((p) => ({ ...p, aiPoints: res.aiPoints }));
    return res.analysis;
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    markNotificationsReadRecord(profile.id).catch(refreshNotifications);
  }, [profile.id, refreshNotifications]);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
    markNotificationsReadRecord(profile.id, id).catch(refreshNotifications);
  }, [profile.id, refreshNotifications]);

  const homeSummary = useMemo(
    () => computeHomeSummary(tasks, sessions, schedules),
    [tasks, sessions, schedules]
  );

  const value = useMemo(
    () => ({
      isSupabaseConfigured,
      settings,
      updateSettings,
      deviceNotifPermission,
      deviceNotifEnabled,
      toggleDeviceNotifications,
      sendTestDeviceNotification,
      focus,
      lastFocus,
      startFocus,
      changeFocus,
      analyzeTask,
      recovering,
      changePassword,
      dataError,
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
      settings,
      updateSettings,
      deviceNotifPermission,
      deviceNotifEnabled,
      toggleDeviceNotifications,
      sendTestDeviceNotification,
      focus,
      lastFocus,
      startFocus,
      changeFocus,
      analyzeTask,
      recovering,
      changePassword,
      dataError,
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
