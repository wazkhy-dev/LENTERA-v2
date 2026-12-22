import React, { useState, useCallback } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { SCREEN_LIST, INITIAL_SCHEDULES, INITIAL_NOTIFICATIONS } from './data/mockData';
import { BottomNav, QuickActionSheet, SparkleIcon } from './components/ui';
import { LoginScreen, OnboardingScreen } from './screens/AuthOnboarding';
import { DashboardScreen, CalendarScreen, ReminderScreen } from './screens/CoreScreens';
import { AiHomeScreen, AiChatScreen, UploadTaskScreen } from './screens/AiScreens';
import { AnalysisScreen, GuidedLearningScreen, FocusModeScreen, EvaluationScreen } from './screens/LearningScreens';
import { SessionSummaryScreen, ProgressScreen, NotificationsScreen, ProfileScreen } from './screens/InsightsScreens';

const NAV_SCREENS = new Set(['dashboard', 'calendar', 'ai-home', 'chat', 'progress', 'notifications', 'profile']);

const NAV_ACTIVE_MAP = {
  dashboard: 'dashboard',
  calendar: 'calendar',
  'ai-home': 'ai-home',
  chat: 'ai-home',
  progress: 'progress',
  notifications: 'dashboard',
  profile: 'dashboard',
};

const GROUPS = ['Onboarding', 'Utama', 'AI & Tugas', 'Belajar', 'Progres & Akun'];

export default function App() {
  const [screen, setScreen] = useState('login');
  const [direction, setDirection] = useState(1);
  const [fabOpen, setFabOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const [profile, setProfile] = useState({
    name: 'Rezqa',
    grade: 'SMA / SMK • Kelas 11',
    subjects: 'Matematika, Fisika, Biologi',
    studyTime: 'Sore, 16.00 - 18.00',
    aiStyle: 'Bertahap (Sokratik) • Tanpa Jawaban Instan',
  });

  const [schedules, setSchedules] = useState(INITIAL_SCHEDULES);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const showToast = useCallback((message) => {
    setToast(message);
    window.clearTimeout(window.__lenteraToastTimer);
    window.__lenteraToastTimer = window.setTimeout(() => setToast(null), 2400);
  }, []);

  const navigate = useCallback((target) => {
    const fromIdx = SCREEN_LIST.findIndex((s) => s.id === screen);
    const toIdx = SCREEN_LIST.findIndex((s) => s.id === target);
    setDirection(toIdx >= fromIdx ? 1 : -1);
    setScreen(target);
    setFabOpen(false);
  }, [screen]);

  const handleAddSchedule = useCallback((item) => {
    setSchedules((prev) => [item, ...prev]);
  }, []);

  const handleMarkAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const renderScreen = () => {
    switch (screen) {
      case 'login':
        return <LoginScreen onNavigate={navigate} onToast={showToast} />;
      case 'onboarding':
        return <OnboardingScreen profile={profile} setProfile={setProfile} onNavigate={navigate} onToast={showToast} />;
      case 'dashboard':
        return <DashboardScreen profile={profile} unreadCount={unreadCount} onNavigate={navigate} />;
      case 'calendar':
        return <CalendarScreen schedules={schedules} onNavigate={navigate} />;
      case 'reminder':
        return <ReminderScreen onNavigate={navigate} onAddSchedule={handleAddSchedule} onToast={showToast} />;
      case 'ai-home':
        return <AiHomeScreen profile={profile} onNavigate={navigate} onToast={showToast} />;
      case 'chat':
        return <AiChatScreen onNavigate={navigate} />;
      case 'upload':
        return <UploadTaskScreen onNavigate={navigate} onToast={showToast} />;
      case 'analysis':
        return <AnalysisScreen onNavigate={navigate} />;
      case 'guided':
        return <GuidedLearningScreen onNavigate={navigate} />;
      case 'focus':
        return <FocusModeScreen onNavigate={navigate} />;
      case 'evaluation':
        return <EvaluationScreen onNavigate={navigate} />;
      case 'summary':
        return <SessionSummaryScreen profile={profile} onNavigate={navigate} />;
      case 'progress':
        return <ProgressScreen />;
      case 'notifications':
        return (
          <NotificationsScreen
            notifications={notifications}
            onMarkAllRead={handleMarkAllRead}
            onNavigate={navigate}
            onToast={showToast}
          />
        );
      case 'profile':
        return <ProfileScreen profile={profile} onNavigate={navigate} onToast={showToast} />;
      default:
        return <DashboardScreen profile={profile} unreadCount={unreadCount} onNavigate={navigate} />;
    }
  };

  const slideVariants = {
    initial: (dir) => ({
      opacity: 0,
      x: dir * 28,
      scale: 0.99,
    }),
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
    <MotionConfig reducedMotion="user">
      <div className="stage">
        {/* Desktop preview badge (auto-hidden on mobile) */}
        <div className="desktop-brand-badge">
          <div className="desktop-brand-dot">
            <SparkleIcon size={18} />
          </div>
          <div className="desktop-brand-text">
            <strong>LENTERA</strong>
            <span>16 Mobile Screens</span>
          </div>
        </div>

        {/* Desktop quick screen switcher rail */}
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

        {/* Mobile Device Viewport (390x844 on desktop, full-bleed on mobile) */}
        <main className="phone-frame">
          <div className="screen-host">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={screen}
                custom={direction}
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                style={{ position: 'absolute', inset: 0 }}
              >
                {renderScreen()}
              </motion.div>
            </AnimatePresence>

            {/* Toast Notification */}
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

            {/* Persistent Bottom Navigation */}
            {NAV_SCREENS.has(screen) && (
              <BottomNav
                active={NAV_ACTIVE_MAP[screen] || 'dashboard'}
                onNavigate={navigate}
                onOpenFab={() => setFabOpen(true)}
              />
            )}

            {/* Quick Action Bottom Sheet for Center FAB */}
            <QuickActionSheet
              open={fabOpen}
              onClose={() => setFabOpen(false)}
              onNavigate={navigate}
            />
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
