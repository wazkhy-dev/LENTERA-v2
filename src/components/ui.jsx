import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  Calendar,
  Sparkles,
  BarChart3,
  Plus,
  ChevronLeft,
  Camera,
  BellPlus,
  BookOpen,
  X,
} from 'lucide-react';

export const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.04,
    },
  },
};

export const fadeUpItem = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 360, damping: 28 },
  },
};

export function CubeWatermark({ style, className = '', size = 56 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`cube-watermark ${className}`}
      style={style}
      aria-hidden="true"
    >
      <path d="M32 6L54 18.5V43.5L32 56L10 43.5V18.5L32 6Z" fill="#FFFFFF" fillOpacity="0.45" />
      <path d="M32 6L54 18.5L32 31L10 18.5L32 6Z" fill="#FFFFFF" fillOpacity="0.72" />
      <path d="M32 31L54 18.5V43.5L32 56V31Z" fill="#FFFFFF" fillOpacity="0.28" />
    </svg>
  );
}

export function SparkleIcon({ size = 34, color = '#FFFFFF' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M20 3C21.2 12.6 27.4 18.8 37 20C27.4 21.2 21.2 27.4 20 37C18.8 27.4 12.6 21.2 3 20C12.6 18.8 18.8 12.6 20 3Z"
        fill={color}
      />
    </svg>
  );
}

export function AiOrb({ size = 'md', onClick }) {
  const isSm = size === 'sm';
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.94 }}
      whileHover={{ scale: 1.04 }}
      className="ai-orb-wrap"
      style={{
        width: isSm ? 90 : 112,
        height: isSm ? 90 : 112,
        cursor: onClick ? 'pointer' : 'default',
      }}
      aria-label="Lentera AI Tutor"
    >
      <div className="ai-orb-ring" />
      <div className={`ai-orb ${isSm ? 'sm' : ''}`}>
        <div className="ai-orb-star">
          <SparkleIcon size={isSm ? 28 : 36} />
        </div>
      </div>
    </motion.button>
  );
}

export function BackButton({ onClick, dark = false }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className="btn-icon-circle"
      style={dark ? { background: 'rgba(255,255,255,0.95)', color: 'var(--ink)' } : undefined}
      aria-label="Kembali"
    >
      <ChevronLeft size={19} strokeWidth={2.5} />
    </motion.button>
  );
}

export function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`toggle-track ${checked ? 'on' : ''}`}
    >
      <motion.span
        className="toggle-thumb"
        layout
        transition={{ type: 'spring', stiffness: 520, damping: 32 }}
        style={{ marginLeft: checked ? 'auto' : 0 }}
      />
    </button>
  );
}

export function GoogleLogo({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 5.04c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.48 15.23.36 12 .36 7.45.36 3.53 2.97 1.62 6.77l3.98 3.09c.95-2.85 3.6-4.82 6.4-4.82z"
      />
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.7 2.87c2.16-2 3.72-4.94 3.72-8.69z"
      />
      <path
        fill="#FBBC05"
        d="M5.6 14.14a7.17 7.17 0 010-4.28L1.62 6.77a11.64 11.64 0 000 10.46l3.98-3.09z"
      />
      <path
        fill="#34A853"
        d="M12 23.64c3.24 0 5.95-1.08 7.93-2.91l-3.7-2.87c-1.08.72-2.45 1.16-4.23 1.16-2.8 0-5.45-1.97-6.4-4.82l-3.98 3.09C3.53 21.03 7.45 23.64 12 23.64z"
      />
    </svg>
  );
}

export function AnimatedNumber({ value, suffix = '', prefix = '', duration = 900 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let startTime = null;
    let rafId;
    const step = (ts) => {
      if (!startTime) startTime = ts;
      const prog = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - prog, 3);
      setDisplay(Math.round(eased * value));
      if (prog < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration]);
  return (
    <span style={{ fontVariantNumeric: 'tabular-nums' }}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

export function DonutChart({ percent = 80, size = 88 }) {
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const dash = (percent / 100) * circ;
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#FFE4D0"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#donutOrange)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - dash }}
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        />
        <defs>
          <linearGradient id="donutOrange" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF7A2F" />
            <stop offset="100%" stopColor="#E1560C" />
          </linearGradient>
        </defs>
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          fontSize: 16,
          fontWeight: 800,
          color: 'var(--ink)',
        }}
      >
        <AnimatedNumber value={percent} suffix="%" />
      </div>
    </div>
  );
}

export function SparklineChart({ weeklyBars = [] }) {
  const mins = weeklyBars.length === 7 ? weeklyBars.map((b) => Number(b.minutes || 0)) : [0, 0, 0, 0, 0, 0, 0];
  const hasActivity = mins.some((m) => m > 0);
  const maxVal = Math.max(45, ...mins);
  const xs = [8, 37, 66, 95, 124, 153, 182];
  const ys = mins.map((m) => (hasActivity ? Math.round(58 - (m / maxVal) * 44) : 54));

  const path = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${x} ${ys[i]}`).join(' ');
  const area = `${path} L182 66 L8 66 Z`;
  const activeDots = xs
    .map((cx, i) => ({ cx, cy: ys[i], val: mins[i] }))
    .filter((d) => d.val > 0);

  return (
    <div>
      <svg viewBox="0 0 190 70" style={{ width: '100%', height: 70, overflow: 'visible' }}>
        <defs>
          <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EE5E14" stopOpacity={hasActivity ? '0.24' : '0.06'} />
            <stop offset="100%" stopColor="#EE5E14" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        <motion.path
          d={area}
          fill="url(#sparkFill)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        />
        <motion.path
          d={path}
          fill="none"
          stroke={hasActivity ? '#EE5E14' : '#E5C6B0'}
          strokeWidth="2.6"
          strokeDasharray={hasActivity ? undefined : '5 5'}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
        {activeDots.map((d, i) => (
          <motion.circle
            key={i}
            cx={d.cx}
            cy={d.cy}
            r={4}
            fill="#FFFFFF"
            stroke="#EE5E14"
            strokeWidth="2.4"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 18, delay: 0.3 + i * 0.08 }}
          />
        ))}
      </svg>
      {!hasActivity && (
        <div style={{ fontSize: 11, color: 'var(--muted)', textAlign: 'center', marginTop: 2 }}>
          Belum ada sesi belajar tercatat minggu ini
        </div>
      )}
    </div>
  );
}

export function BottomNav({ active, onNavigate, onOpenFab }) {
  const items = [
    { id: 'dashboard', label: 'Beranda', icon: Home },
    { id: 'calendar', label: 'Kalender', icon: Calendar },
    null,
    { id: 'ai-home', label: 'AI Tutor', icon: Sparkles },
    { id: 'progress', label: 'Progres', icon: BarChart3 },
  ];

  return (
    <div className="bottom-nav-wrap">
      <nav className="bottom-nav" aria-label="Navigasi bawah">
        {items.map((item) => {
          if (!item) {
            return (
              <div key="fab" className="bnav-fab-slot">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={onOpenFab}
                  className="bnav-fab"
                  aria-label="Tambah atau foto tugas"
                >
                  <Plus size={26} strokeWidth={2.5} />
                </motion.button>
              </div>
            );
          }
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`bnav-item ${isActive ? 'active' : ''}`}
            >
              {isActive && (
                <motion.span
                  layoutId="bnavActivePill"
                  transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                  style={{
                    position: 'absolute',
                    top: 6,
                    width: 28,
                    height: 3,
                    borderRadius: 99,
                    background: 'var(--orange-500)',
                  }}
                />
              )}
              <Icon size={20} strokeWidth={isActive ? 2.4 : 1.9} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export function QuickActionSheet({ open, onClose, onNavigate }) {
  const actions = [
    {
      id: 'upload',
      title: 'Foto Tugas',
      desc: 'Scan soal dari buku atau catatan',
      icon: Camera,
      bg: '#FFE8D7',
      color: '#E1560C',
    },
    {
      id: 'reminder',
      title: 'Buat Pengingat',
      desc: 'Atur jadwal tugas, latihan, atau ujian',
      icon: BellPlus,
      bg: '#E8F4FE',
      color: '#2F95EC',
    },
    {
      id: 'guided',
      title: 'Mulai Kerjakan',
      desc: 'Lanjutkan bimbingan Persamaan Linear',
      icon: BookOpen,
      bg: '#F2ECFE',
      color: '#8B5CF6',
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(26, 15, 8, 0.42)',
              backdropFilter: 'blur(3px)',
              zIndex: 50,
            }}
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              background: '#fff',
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              padding: '12px 18px 26px',
              zIndex: 55,
              boxShadow: '0 -12px 36px rgba(0,0,0,0.16)',
            }}
          >
            <div
              style={{
                width: 40,
                height: 4,
                borderRadius: 99,
                background: '#E4DFDA',
                margin: '0 auto 14px',
              }}
            />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>Aksi Cepat</h3>
                <p style={{ margin: '2px 0 0', fontSize: 11.5, color: 'var(--muted)' }}>
                  Pilih cara mulai belajarmu sekarang
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="btn-icon-circle"
                style={{ background: 'var(--orange-75)', boxShadow: 'none' }}
                aria-label="Tutup"
              >
                <X size={17} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {actions.map((act) => {
                const Icon = act.icon;
                return (
                  <motion.button
                    key={act.id}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      onClose();
                      onNavigate(act.id);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '12px 14px',
                      borderRadius: 18,
                      background: 'var(--orange-50)',
                      border: '1px solid rgba(238, 94, 20, 0.12)',
                      textAlign: 'left',
                    }}
                  >
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 14,
                        background: act.bg,
                        color: act.color,
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={20} strokeWidth={2.2} />
                    </div>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink)' }}>{act.title}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 1 }}>{act.desc}</div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDialog({ dialog, onClose }) {
  return (
    <AnimatePresence>
      {dialog && (
        <>
          <motion.div
            key="confirm-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(26, 15, 8, 0.45)',
              backdropFilter: 'blur(3px)',
              zIndex: 70,
            }}
          />
          <motion.div
            key="confirm-card"
            role="alertdialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            style={{
              position: 'absolute',
              left: 24,
              right: 24,
              top: '50%',
              marginTop: -90,
              background: '#fff',
              borderRadius: 24,
              padding: '20px 18px 16px',
              zIndex: 75,
              boxShadow: '0 24px 48px rgba(0,0,0,0.22)',
              textAlign: 'center',
            }}
          >
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--ink)' }}>{dialog.title}</h3>
            <p style={{ margin: '6px 0 16px', fontSize: 12, color: 'var(--muted)', lineHeight: 1.45 }}>
              {dialog.message}
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn-secondary" style={{ flex: 1, height: 42 }} onClick={onClose}>
                Batal
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{
                  flex: 1,
                  height: 42,
                  ...(dialog.danger ? { background: 'var(--danger)', boxShadow: 'none' } : {}),
                }}
                onClick={() => {
                  onClose();
                  dialog.onConfirm();
                }}
              >
                {dialog.confirmLabel || 'Ya'}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function LenteraLogo({ size = 38, variant = 'soft', style }) {
  const isWhiteCard = variant === 'elevated';
  const imgSize = Math.round(size * 0.74);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.3),
        background: isWhiteCard
          ? '#FFFFFF'
          : 'linear-gradient(145deg, #FFFDFB 0%, #FFF2E6 100%)',
        border: isWhiteCard
          ? '1px solid rgba(255, 255, 255, 0.85)'
          : '1px solid rgba(238, 94, 20, 0.18)',
        boxShadow: isWhiteCard
          ? '0 8px 20px rgba(120, 44, 8, 0.2)'
          : '0 4px 12px rgba(238, 94, 20, 0.14)',
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
        ...style,
      }}
    >
      <img
        src="/lentera-logo.png"
        alt="Logo Lentera"
        style={{
          width: imgSize,
          height: imgSize,
          objectFit: 'contain',
          display: 'block',
          filter: 'drop-shadow(0 2px 4px rgba(238, 94, 20, 0.18))',
        }}
      />
    </div>
  );
}
