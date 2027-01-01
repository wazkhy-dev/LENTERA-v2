import React, { useState, useCallback, useRef } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  Home,
  CheckSquare,
  Calendar,
  Clock,
  Sparkles,
  Camera,
  BookOpen,
  Timer,
  BarChart3,
  Bell,
  User,
  Plus,
  CheckCircle2,
} from 'lucide-react';
import './desktop.css';
import { LenteraLogo } from '../components/ui';
import { DesktopPageSkeleton } from '../components/LoadingUI';
import { useLentera } from '../context/LenteraContext';
import { DesktopLogin, DesktopOnboarding } from './screens/DesktopAuth';
import { DesktopDashboard, DesktopCalendar, DesktopReminder, DesktopMyTasks } from './screens/DesktopCore';
import { DesktopAiHome, DesktopAiChat, DesktopUpload, DesktopAnalysis } from './screens/DesktopAi';
import { DesktopGuided, DesktopFocus, DesktopEvaluation, DesktopSummary } from './screens/DesktopLearning';
import { DesktopProgress, DesktopNotifications, DesktopProfile } from './screens/DesktopInsights';

const ACTIVE_NAV_MAP = {
  dashboard: 'dashboard',
  tasks: 'tasks',
  summary: 'tasks',
  calendar: 'calendar',
  reminder: 'reminder',
  'ai-home': 'ai-home',
  chat: 'ai-home',
  upload: 'upload',
  analysis: 'upload',
  guided: 'guided',
  evaluation: 'guided',
  focus: 'focus',
  progress: 'progress',
  notifications: 'notifications',
  profile: 'profile',
};

const SKELETON_PAGES = new Set([
  'dashboard',
  'tasks',
  'calendar',
  'reminder',
  'ai-home',
  'chat',
  'progress',
  'notifications',
  'profile',
]);

export default function DesktopApp() {
  const {
    authReady,
    isAuthenticated,
    profile,
    setProfile,
    tasks,
    schedules: events,
    sessions,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    homeSummary,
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
  } = useLentera();

  const [page, setPage] = useState('login');
  const [params, setParams] = useState({});
  const [toast, setToast] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [pageLoading, setPageLoading] = useState(false);
  const toastTimer = useRef(null);
  const skelTimer = useRef(null);
  const [lastScore, setLastScore] = useState(null);

  const triggerSkeleton = useCallback((targetPage) => {
    clearTimeout(skelTimer.current);
    if (!SKELETON_PAGES.has(targetPage)) {
      setPageLoading(false);
      return;
    }
    setPageLoading(true);
    skelTimer.current = setTimeout(() => setPageLoading(false), 380);
  }, []);

  React.useEffect(() => () => clearTimeout(skelTimer.current), []);

  React.useEffect(() => {
    if (!authReady) return;
    if (isAuthenticated && page === 'login') {
      setPage('dashboard');
      triggerSkeleton('dashboard');
    } else if (!isAuthenticated && page !== 'login' && page !== 'onboarding') {
      setPage('login');
      setPageLoading(false);
    }
  }, [authReady, isAuthenticated, page, triggerSkeleton]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const navigate = useCallback((nextPage, nextParams = {}) => {
    setPage((prev) => {
      if (prev !== nextPage) triggerSkeleton(nextPage);
      return nextPage;
    });
    setParams(nextParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [triggerSkeleton]);

  React.useEffect(() => {
    if (!isAuthenticated) return undefined;
    const urlParams = new URLSearchParams(window.location.search);
    const urlTarget = urlParams.get('target');
    if (urlTarget) {
      navigate(urlTarget);
      window.history.replaceState({}, '', window.location.pathname);
    }
    const onNotifNavigate = (e) => {
      if (e.detail?.target) navigate(e.detail.target);
    };
    window.addEventListener('lentera:navigate', onNotifNavigate);
    return () => window.removeEventListener('lentera:navigate', onNotifNavigate);
  }, [isAuthenticated, navigate]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const navItems = [
    { id: 'dashboard', label: 'Beranda', icon: Home },
    { id: 'tasks', label: 'My Tasks (Tugas Saya)', icon: CheckSquare },
    { id: 'calendar', label: 'Kalender Belajar', icon: Calendar },
    { id: 'reminder', label: 'Buat Pengingat', icon: Clock },
    { id: 'ai-home', label: 'Lentera AI Tutor', icon: Sparkles },
    { id: 'upload', label: 'Foto & Analisis Tugas', icon: Camera },
    { id: 'guided', label: 'Bimbingan Soal', icon: BookOpen },
    { id: 'focus', label: 'Mode Fokus', icon: Timer },
    { id: 'progress', label: 'Progres Belajar', icon: BarChart3 },
    { id: 'notifications', label: `Notifikasi${unreadCount ? ` (${unreadCount})` : ''}`, icon: Bell },
    { id: 'profile', label: 'Profil & Pengaturan', icon: User },
  ];

  const handleArchiveTask = async (id, restore = false) => {
    try {
      await archiveTask(id, restore);
      showToast(restore ? 'Tugas dipulihkan dari Arsip' : 'Tugas dipindahkan ke tab Arsip');
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui arsip tugas');
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await deleteTask(id);
      showToast('Tugas dihapus. Statistik progres tetap terjaga.');
    } catch (err) {
      showToast(err.message || 'Gagal menghapus tugas');
    }
  };

  const handleCompleteTask = async (id, score = null) => {
    try {
      await completeTask(id, score);
      showToast('Tugas ditandai selesai! (+35 XP)');
    } catch (err) {
      showToast(err.message || 'Gagal menyelesaikan tugas');
    }
  };

  const renderPage = () => {
    switch (page) {
      case 'login':
        return <DesktopLogin onNavigate={navigate} onToast={showToast} />;
      case 'onboarding':
        return <DesktopOnboarding profile={profile} setProfile={setProfile} onNavigate={navigate} onToast={showToast} />;
      case 'dashboard':
        return <DesktopDashboard profile={profile} homeSummary={homeSummary} events={events} onNavigate={navigate} />;
      case 'tasks':
        return (
          <DesktopMyTasks
            tasks={tasks}
            onAddTask={addTask}
            onEditTask={editTask}
            onUpdateProgress={updateTaskProgress}
            onArchiveTask={handleArchiveTask}
            onDeleteTask={handleDeleteTask}
            onCompleteTask={(id) => handleCompleteTask(id)}
            onNavigate={navigate}
            onConfirm={setDialog}
            onToast={showToast}
          />
        );
      case 'calendar':
        return (
          <DesktopCalendar
            events={events}
            onToggleDone={toggleScheduleDone}
            onDeleteEvent={deleteSchedule}
            onConfirm={setDialog}
            onToast={showToast}
            onNavigate={navigate}
          />
        );
      case 'reminder':
        return (
          <DesktopReminder
            params={params}
            events={events}
            onAddEvent={addSchedule}
            onEditEvent={editSchedule}
            onToggleDone={toggleScheduleDone}
            onDeleteEvent={deleteSchedule}
            onConfirm={setDialog}
            onToast={showToast}
            onNavigate={navigate}
          />
        );
      case 'ai-home':
        return <DesktopAiHome profile={profile} onNavigate={navigate} onToast={showToast} onConfirm={setDialog} />;
      case 'chat':
        return <DesktopAiChat params={params} onNavigate={navigate} onConfirm={setDialog} onToast={showToast} />;
      case 'upload':
        return <DesktopUpload onAddTask={addTask} onNavigate={navigate} onToast={showToast} />;
      case 'analysis':
        return <DesktopAnalysis params={params} onNavigate={navigate} />;
      case 'guided':
        return <DesktopGuided onNavigate={navigate} />;
      case 'focus':
        return <DesktopFocus onNavigate={navigate} onConfirm={setDialog} />;
      case 'evaluation':
        return <DesktopEvaluation onNavigate={navigate} onFinish={setLastScore} />;
      case 'summary':
        return (
          <DesktopSummary
            profile={profile}
            score={lastScore}
            onNavigate={navigate}
            onCompleteActiveTask={(id) => handleCompleteTask(id, lastScore)}
          />
        );
      case 'progress':
        return <DesktopProgress tasks={tasks} sessions={sessions} homeSummary={homeSummary} onNavigate={navigate} />;
      case 'notifications':
        return (
          <DesktopNotifications
            notifications={notifications}
            onMarkAllRead={markAllNotificationsRead}
            onReadOne={markNotificationRead}
            onNavigate={navigate}
            onToast={showToast}
          />
        );
      case 'profile':
        return (
          <DesktopProfile
            profile={profile}
            setProfile={setProfile}
            onLogout={logout}
            onNavigate={navigate}
            onConfirm={setDialog}
            onToast={showToast}
          />
        );
      default:
        return <DesktopDashboard profile={profile} homeSummary={homeSummary} events={events} onNavigate={navigate} />;
    }
  };

  const isAuthPage = page === 'login' || page === 'onboarding';
  const activeNav = ACTIVE_NAV_MAP[page] || 'dashboard';

  return (
    <div className="desktop-shell">
      <MotionConfig reducedMotion="user">
        {isAuthPage ? (
          renderPage()
        ) : (
          <div className="d-layout">
            {/* Fixed Left Sidebar matching Figma 1440x900 */}
            <aside className="d-sidebar">
              <button type="button" className="d-brand" onClick={() => navigate('dashboard')}>
                <LenteraLogo size={40} variant="soft" />
                <div>
                  <div className="d-brand-title">LENTERA</div>
                  <div className="d-brand-sub">AI Learning Companion</div>
                </div>
              </button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="d-btn-primary"
                style={{ width: '100%', height: 42, fontSize: 12.5 }}
                onClick={() => navigate('upload')}
              >
                <Plus size={16} strokeWidth={2.5} /> Mulai Belajar / Tugas
              </motion.button>

              <nav className="d-nav" aria-label="Navigasi utama desktop">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeNav === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      whileHover={{ x: 3 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => navigate(item.id)}
                      className={`d-nav-btn ${active ? 'active' : ''}`}
                      style={{ background: 'transparent', zIndex: 1 }}
                    >
                      {active && (
                        <motion.span
                          layoutId="dSidebarActivePill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          style={{
                            position: 'absolute',
                            inset: 0,
                            borderRadius: 12,
                            background: 'var(--d-peach-surface)',
                            zIndex: -1,
                          }}
                        />
                      )}
                      <Icon size={16} strokeWidth={active ? 2.4 : 1.9} />
                      <span>{item.label}</span>
                    </motion.button>
                  );
                })}
              </nav>

              <button type="button" className="d-sidebar-user" onClick={() => navigate('profile')}>
                <div className="d-avatar-sm">{profile.name.charAt(0).toUpperCase()}</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--d-ink)' }}>{profile.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--d-muted)' }}>{profile.level} • {profile.kelas}</div>
                </div>
              </button>
            </aside>

            {/* Main Content Stage */}
            <main className="d-main">
              <AnimatePresence mode="wait">
                {pageLoading ? (
                  <motion.div
                    key={`skel-${page}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                  >
                    <DesktopPageSkeleton page={page} />
                  </motion.div>
                ) : (
                  <motion.div
                    key={page}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {renderPage()}
                  </motion.div>
                )}
              </AnimatePresence>
            </main>
          </div>
        )}

        {/* Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="d-toast"
              role="status"
            >
              <CheckCircle2 size={16} color="#FF9F5A" />
              <span>{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Confirm Modal (Archive / Delete / End Focus / Logout) */}
        <AnimatePresence>
          {dialog && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="d-modal-backdrop"
              onClick={() => setDialog(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="d-modal-card"
                onClick={(e) => e.stopPropagation()}
                role="alertdialog"
                aria-modal="true"
              >
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{dialog.title}</h3>
                <p style={{ margin: '8px 0 20px', fontSize: 13, color: 'var(--d-muted)', lineHeight: 1.5 }}>
                  {dialog.message}
                </p>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button type="button" className="d-btn-secondary" style={{ height: 40 }} onClick={() => setDialog(null)}>
                    Batal
                  </button>
                  <button
                    type="button"
                    className="d-btn-primary"
                    style={{
                      height: 40,
                      ...(dialog.danger ? { background: 'var(--d-danger)', boxShadow: 'none' } : {}),
                    }}
                    onClick={() => {
                      const fn = dialog.onConfirm;
                      setDialog(null);
                      fn();
                    }}
                  >
                    {dialog.confirmLabel || 'Konfirmasi'}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </div>
  );
}
