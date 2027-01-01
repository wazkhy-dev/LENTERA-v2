import React, { useState, useCallback, useEffect, useRef } from 'react';
import './mobile.css';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { SCREEN_LIST } from './data/mockData';
import { BottomNav, QuickActionSheet, LenteraLogo, ConfirmDialog } from './components/ui';
import { MobilePageSkeleton } from './components/LoadingUI';
import { useLentera } from './context/LenteraContext';
import { LoginScreen, OnboardingScreen } from './screens/AuthOnboarding';
import { DashboardScreen, CalendarScreen, ReminderScreen } from './screens/CoreScreens';
import { AiHomeScreen, AiChatScreen, UploadTaskScreen } from './screens/AiScreens';
import { AnalysisScreen, GuidedLearningScreen, FocusModeScreen, EvaluationScreen } from './screens/LearningScreens';
import { SessionSummaryScreen, ProgressScreen, NotificationsScreen, ProfileScreen } from './screens/InsightsScreens';

// Screens that show the bottom tab bar
const NAV_SCREENS = new Set(['dashboard', 'calendar', 'ai-home', 'chat', 'progress', 'notifications', 'profile']);

// Which tab is highlighted for each screen
const NAV_ACTIVE_MAP = {
  dashboard: 'dashboard',
  calendar: 'calendar',
  'ai-home': 'ai-home',
  chat: 'ai-home',
  progress: 'progress',
  notifications: 'dashboard',
  profile: 'dashboard',
};

// Root screens: navigating here clears the back history
const ROOT_SCREENS = new Set(['login', 'dashboard', 'calendar', 'ai-home', 'progress']);
const MOBILE_SKELETON_SCREENS = new Set(['dashboard', 'calendar', 'ai-home', 'chat', 'progress', 'notifications', 'profile']);

const GROUPS = ['Onboarding', 'Utama', 'AI & Tugas', 'Belajar', 'Progres & Akun'];

const screenIndex = (id) => SCREEN_LIST.findIndex((s) => s.id === id);

export default function MobileApp() {
  const {
    authReady,
    isAuthenticated,
    profile,
    setProfile,
    tasks,
    schedules,
    sessions,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    homeSummary,
    addTask,
    addSchedule,
    completeTask,
    logout,
  } = useLentera();

  // Navigation history stack: [{ id, params }]
  const [stack, setStack] = useState([{ id: 'login', params: {} }]);
  const [direction, setDirection] = useState(1);
  const [fabOpen, setFabOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [screenLoading, setScreenLoading] = useState(false);
  const toastTimer = useRef(null);
  const skelTimer = useRef(null);

  const current = stack[stack.length - 1];
  const screen = current.id;
  const params = current.params || {};

  const triggerMobileSkeleton = useCallback((target) => {
    clearTimeout(skelTimer.current);
    if (!MOBILE_SKELETON_SCREENS.has(target)) {
      setScreenLoading(false);
      return;
    }
    setScreenLoading(true);
    skelTimer.current = setTimeout(() => setScreenLoading(false), 340);
  }, []);

  useEffect(() => () => clearTimeout(skelTimer.current), []);

  useEffect(() => {
    if (!authReady) return;
    if (isAuthenticated && screen === 'login') {
      setStack([{ id: 'dashboard', params: {} }]);
      triggerMobileSkeleton('dashboard');
    } else if (!isAuthenticated && screen !== 'login' && screen !== 'onboarding') {
      setStack([{ id: 'login', params: {} }]);
      setScreenLoading(false);
    }
  }, [authReady, isAuthenticated, screen, triggerMobileSkeleton]);

  const [lastScore, setLastScore] = useState(null);

  const showToast = useCallback((message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }, []);

  /**
   * navigate(target, { params, replace, reset })
   * - default: push onto history (back returns here)
   * - replace: swap current screen (back skips it)
   * - reset / root screens: start a fresh history
   */
  const navigate = useCallback(
    (target, opts = {}) => {
      setFabOpen(false);
      if (target === screen && !opts.params) return;
      const entry = { id: target, params: opts.params || {} };
      const isRoot = opts.reset || ROOT_SCREENS.has(target);
      setDirection(isRoot && screenIndex(target) < screenIndex(screen) ? -1 : 1);
      if (target !== screen) triggerMobileSkeleton(target);
      setStack((prev) => {
        if (isRoot) return [entry];
        if (opts.replace) return [...prev.slice(0, -1), entry];
        return [...prev, entry];
      });
      // Keep the browser / Android back button in sync
      window.history.pushState({ lentera: true }, '');
    },
    [screen, triggerMobileSkeleton]
  );

  useEffect(() => {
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

  // Browser / hardware back button pops our history
  useEffect(() => {
    const onPop = () => {
      setFabOpen(false);
      setDialog(null);
      setDirection(-1);
      setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const goBack = useCallback(
    (fallback = 'dashboard') => {
      if (stack.length > 1) {
        window.history.back();
      } else {
        setDirection(-1);
        navigate(typeof fallback === 'string' ? fallback : 'dashboard');
      }
    },
    [stack.length, navigate]
  );

  const handleAddSchedule = useCallback((item) => addSchedule(item), [addSchedule]);

  const handleMarkAllRead = useCallback(() => {
    markAllNotificationsRead();
  }, [markAllNotificationsRead]);

  const handleReadOne = useCallback((id) => {
    markNotificationRead(id);
  }, [markNotificationRead]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const common = {
    onNavigate: navigate,
    onBack: goBack,
    onToast: showToast,
    onConfirm: setDialog,
    params,
  };

  const renderScreen = () => {
    switch (screen) {
      case 'login':
        return <LoginScreen {...common} />;
      case 'onboarding':
        return <OnboardingScreen {...common} profile={profile} setProfile={setProfile} />;
      case 'dashboard':
        return <DashboardScreen {...common} profile={profile} schedules={schedules} homeSummary={homeSummary} unreadCount={unreadCount} />;
      case 'calendar':
        return <CalendarScreen {...common} schedules={schedules} />;
      case 'reminder':
        return <ReminderScreen {...common} onAddSchedule={handleAddSchedule} />;
      case 'ai-home':
        return <AiHomeScreen {...common} profile={profile} />;
      case 'chat':
        return <AiChatScreen {...common} />;
      case 'upload':
        return <UploadTaskScreen {...common} onAddTask={addTask} />;
      case 'analysis':
        return <AnalysisScreen {...common} />;
      case 'guided':
        return <GuidedLearningScreen {...common} />;
      case 'focus':
        return <FocusModeScreen {...common} />;
      case 'evaluation':
        return <EvaluationScreen {...common} onFinish={setLastScore} />;
      case 'summary':
        return <SessionSummaryScreen {...common} profile={profile} score={lastScore} />;
      case 'progress':
        return <ProgressScreen {...common} onCompleteTask={completeTask} tasks={tasks} sessions={sessions} homeSummary={homeSummary} />;
      case 'notifications':
        return (
          <NotificationsScreen
            {...common}
            notifications={notifications}
            onMarkAllRead={handleMarkAllRead}
            onReadOne={handleReadOne}
          />
        );
      case 'profile':
        return <ProfileScreen {...common} profile={profile} onLogout={logout} />;
      default:
        return <DashboardScreen {...common} profile={profile} schedules={schedules} homeSummary={homeSummary} unreadCount={unreadCount} />;
    }
  };

  const slideVariants = {
    initial: (dir) => ({ opacity: 0, x: dir * 28, scale: 0.99 }),
    animate: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
    },
    exit: (dir) => ({
      opacity: 0,
      x: dir * -22,
      scale: 0.99,
      transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
    }),
  };

  return (
    <div className="mobile-shell">
      <MotionConfig reducedMotion="user">
      <div className="stage">
        <div className="desktop-brand-badge">
          <LenteraLogo size={36} variant="elevated" />
          <div className="desktop-brand-text">
            <strong>LENTERA</strong>
            <span>16 Mobile Screens</span>
          </div>
        </div>

        <aside className="desktop-navigator" aria-label="Daftar 16 layar mobile">
          {GROUPS.map((group) => (
            <React.Fragment key={group}>
              <div className="nav-rail-label">{group}</div>
              {SCREEN_LIST.filter((s) => s.group === group).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => navigate(s.id)}
                  className={`nav-rail-item ${screen === s.id ? 'active' : ''}`}
                >
                  <span className="nav-rail-code">{s.code}</span>
                  <span>{s.label}</span>
                </button>
              ))}
            </React.Fragment>
          ))}
        </aside>

        <main className="phone-frame">
          <div className="screen-host">
            <AnimatePresence mode="wait" custom={direction}>
              {screenLoading ? (
                <motion.div
                  key={`mskel-${screen}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  style={{ position: 'absolute', inset: 0 }}
                >
                  <MobilePageSkeleton screen={screen} />
                </motion.div>
              ) : (
                <motion.div
                  key={`${screen}-${stack.length}`}
                  custom={direction}
                  variants={slideVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  style={{ position: 'absolute', inset: 0 }}
                >
                  {renderScreen()}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {toast && (
                <motion.div
                  initial={{ opacity: 0, y: -18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  className="toast"
                  role="status"
                >
                  <CheckCircle2 size={16} color="#FF9F5A" />
                  <span>{toast}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {NAV_SCREENS.has(screen) && (
              <BottomNav
                active={NAV_ACTIVE_MAP[screen] || 'dashboard'}
                onNavigate={navigate}
                onOpenFab={() => setFabOpen(true)}
              />
            )}

            <QuickActionSheet open={fabOpen} onClose={() => setFabOpen(false)} onNavigate={navigate} />

            <ConfirmDialog dialog={dialog} onClose={() => setDialog(null)} />
          </div>
        </main>
      </div>
      </MotionConfig>
    </div>
  );
}
