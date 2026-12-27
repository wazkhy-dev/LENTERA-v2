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
import { SparkleIcon } from '../components/ui';
import { DESKTOP_INITIAL_TASKS, DESKTOP_INITIAL_EVENTS, DESKTOP_INITIAL_NOTIFS } from './desktopData';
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

export default function DesktopApp() {
  const [page, setPage] = useState('login');
  const [params, setParams] = useState({});
  const [toast, setToast] = useState(null);
  const [dialog, setDialog] = useState(null);
  const toastTimer = useRef(null);

  const [profile, setProfile] = useState({
    name: 'Rezqa',
    level: 'SMA / SMK',
    kelas: 'Kelas 11',
    grade: 'SMA / SMK • Kelas 11',
    subjects: 'Matematika, Fisika, Biologi',
    subjectsList: ['Matematika', 'Fisika', 'Biologi'],
    studyTime: 'Sore (16.00-18.00)',
    aiStyle: 'Bertahap (Sokratik)',
  });

  const [tasks, setTasks] = useState(DESKTOP_INITIAL_TASKS);
  const [events, setEvents] = useState(DESKTOP_INITIAL_EVENTS);
  const [notifications, setNotifications] = useState(DESKTOP_INITIAL_NOTIFS);
  const [lastScore, setLastScore] = useState(90);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const navigate = useCallback((nextPage, nextParams = {}) => {
    setPage(nextPage);
    setParams(nextParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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

  const handleArchiveTask = (id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, statusTab: 'archived', status: 'Arsip' } : t)));
    showToast('Tugas dipindahkan ke tab Arsip');
  };

  const handleDeleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    showToast('Tugas dihapus. Statistik progres tetap terjaga.');
  };

  const handleCompleteTask = (id) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, statusTab: 'done', status: 'Tugas Selesai', badge: 'Sudah Dikuasai', progress: 100 } : t
      )
    );
    showToast('Tugas ditandai selesai!');
  };

  const renderPage = () => {
    switch (page) {
      case 'login':
        return <DesktopLogin onNavigate={navigate} onToast={showToast} />;
      case 'onboarding':
        return <DesktopOnboarding profile={profile} setProfile={setProfile} onNavigate={navigate} onToast={showToast} />;
      case 'dashboard':
        return <DesktopDashboard profile={profile} events={events} onNavigate={navigate} />;
      case 'tasks':
        return (
          <DesktopMyTasks
            tasks={tasks}
            onArchiveTask={handleArchiveTask}
            onDeleteTask={handleDeleteTask}
            onCompleteTask={handleCompleteTask}
            onNavigate={navigate}
            onConfirm={setDialog}
          />
        );
      case 'calendar':
        return <DesktopCalendar events={events} onNavigate={navigate} />;
      case 'reminder':
        return (
          <DesktopReminder
            events={events}
            onAddEvent={(ev) => setEvents((prev) => [ev, ...prev])}
            onToast={showToast}
            onNavigate={navigate}
          />
        );
      case 'ai-home':
        return <DesktopAiHome profile={profile} onNavigate={navigate} onToast={showToast} />;
      case 'chat':
        return <DesktopAiChat params={params} onNavigate={navigate} />;
      case 'upload':
        return <DesktopUpload onNavigate={navigate} onToast={showToast} />;
      case 'analysis':
        return <DesktopAnalysis onNavigate={navigate} />;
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
            onCompleteActiveTask={() => handleCompleteTask('t1')}
          />
        );
      case 'progress':
        return <DesktopProgress onNavigate={navigate} />;
      case 'notifications':
        return (
          <DesktopNotifications
            notifications={notifications}
            onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))}
            onReadOne={(id) => setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)))}
            onNavigate={navigate}
            onToast={showToast}
          />
        );
      case 'profile':
        return (
          <DesktopProfile
            profile={profile}
            setProfile={setProfile}
            onNavigate={navigate}
            onConfirm={setDialog}
            onToast={showToast}
          />
        );
      default:
        return <DesktopDashboard profile={profile} events={events} onNavigate={navigate} />;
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
                <div className="d-brand-orb">
                  <SparkleIcon size={16} />
                </div>
                <div>
                  <div className="d-brand-title">LENTERA</div>
                  <div className="d-brand-sub">AI Learning Companion</div>
                </div>
              </button>

              <button type="button" className="d-btn-primary" style={{ width: '100%', height: 42, fontSize: 12.5 }} onClick={() => navigate('upload')}>
                <Plus size={16} strokeWidth={2.5} /> Mulai Belajar / Tugas
              </button>

              <nav className="d-nav" aria-label="Navigasi utama desktop">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id)}
                      className={`d-nav-btn ${active ? 'active' : ''}`}
                    >
                      <Icon size={16} strokeWidth={active ? 2.4 : 1.9} />
                      <span>{item.label}</span>
                    </button>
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
                <motion.div
                  key={page}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {renderPage()}
                </motion.div>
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
