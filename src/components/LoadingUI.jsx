import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function Skel({ w = '100%', h = 16, r = 12, variant = '', style }) {
  return (
    <div
      className={`lentera-skel ${variant}`}
      style={{
        width: w,
        height: h,
        borderRadius: r,
        flexShrink: 0,
        ...style,
      }}
    />
  );
}

/* ============================================================================
   1. FULL-SCREEN LOGO SPLASH LOADER (SAAT PERTAMA MASUK WEB)
   ============================================================================ */
export function SplashLoader({ visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="lentera-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="lentera-splash"
          role="status"
          aria-label="Memuat Lentera"
        >
          <motion.div
            initial={{ scale: 0.78, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className="lentera-splash-stage"
          >
            <div className="lentera-splash-halo" />
            <div className="lentera-splash-ring" />
            <div className="lentera-splash-badge">
              <img src="/lentera-logo.png" alt="Lentera" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14, duration: 0.35 }}
            style={{ textAlign: 'center' }}
          >
            <div
              style={{
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: '0.14em',
                color: '#482411',
              }}
            >
              LENTERA
            </div>
            <div
              style={{
                fontSize: 12.5,
                fontWeight: 600,
                color: '#8D6A56',
                marginTop: 4,
              }}
            >
              Menyalakan ruang belajarmu...
            </div>
          </motion.div>

          <div className="lentera-splash-track">
            <motion.div
              className="lentera-splash-bar"
              initial={{ width: '8%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ============================================================================
   2. DESKTOP PAGE-MATCHED SHIMMER SKELETONS
   ============================================================================ */
export function DesktopPageSkeleton({ page = 'dashboard' }) {
  if (page === 'ai-home' || page === 'chat') {
    return (
      <div className="d-container" aria-hidden="true">
        <div className="d-grid-2" style={{ gridTemplateColumns: '1.8fr 0.85fr' }}>
          <div className="d-card" style={{ minHeight: 720, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <Skel w={36} h={36} r={999} />
                <Skel w={180} h={20} r={8} />
              </div>
              <Skel w={130} h={26} r={999} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, margin: '28px 0' }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
                <Skel w={32} h={32} r={999} />
                <Skel w="58%" h={68} r={18} variant="soft" />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', alignItems: 'flex-end' }}>
                <Skel w="46%" h={52} r={18} />
                <Skel w={32} h={32} r={999} />
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
                <Skel w={32} h={32} r={999} />
                <Skel w="64%" h={82} r={18} variant="soft" />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <Skel w={130} h={30} r={999} variant="soft" />
                <Skel w={150} h={30} r={999} variant="soft" />
                <Skel w={115} h={30} r={999} variant="soft" />
              </div>
              <Skel w="100%" h={48} r={999} />
            </div>
          </div>

          <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Skel w="60%" h={18} r={8} />
            <Skel w="80%" h={13} r={6} variant="soft" />
            <Skel w="100%" h={40} r={999} />
            {[1, 2, 3, 4].map((i) => (
              <Skel key={i} w="100%" h={62} r={14} variant="soft" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (page === 'tasks') {
    return (
      <div className="d-container" aria-hidden="true">
        <div className="lentera-skel hero" style={{ height: 112, borderRadius: 22, padding: '24px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10 }}>
          <Skel w={210} h={11} r={6} variant="soft" style={{ opacity: 0.55 }} />
          <Skel w={320} h={26} r={10} variant="soft" style={{ opacity: 0.7 }} />
          <Skel w={420} h={14} r={6} variant="soft" style={{ opacity: 0.55 }} />
        </div>

        <div className="d-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {[96, 124, 136, 98, 86].map((w, idx) => (
              <Skel key={idx} w={w} h={34} r={999} variant={idx === 0 ? '' : 'soft'} />
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 210px', gap: 10 }}>
            <Skel w="100%" h={42} r={12} variant="soft" />
            <Skel w="100%" h={42} r={12} variant="soft" />
          </div>
        </div>

        <div className="d-grid-even">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  <Skel w={84} h={24} r={999} />
                  <Skel w={106} h={24} r={999} variant="soft" />
                </div>
                <Skel w={30} h={30} r={10} variant="soft" />
              </div>
              <Skel w="78%" h={20} r={8} />
              <Skel w="94%" h={14} r={6} variant="soft" />
              <Skel w="100%" h={8} r={999} variant="soft" />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Skel w={120} h={13} r={6} variant="soft" />
                <Skel w={140} h={36} r={999} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Default / Dashboard / Calendar / Progress / Profile 2-column skeleton
  return (
    <div className="d-container" aria-hidden="true">
      <div className="lentera-skel hero" style={{ height: 112, borderRadius: 22, padding: '24px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10 }}>
        <Skel w={220} h={11} r={6} variant="soft" style={{ opacity: 0.55 }} />
        <Skel w={390} h={26} r={10} variant="soft" style={{ opacity: 0.7 }} />
        <Skel w={310} h={14} r={6} variant="soft" style={{ opacity: 0.55 }} />
      </div>

      <div className="d-grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Skel w="52%" h={18} r={8} />
              <Skel w={44} h={18} r={8} />
            </div>
            <Skel w="100%" h={10} r={999} variant="soft" />
            <Skel w="100%" h={46} r={14} variant="soft" />
            <Skel w={190} h={42} r={999} />
          </div>

          <div className="d-grid-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="d-card" style={{ padding: 15, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Skel w={36} h={36} r={11} />
                <Skel w="76%" h={15} r={6} />
                <Skel w="90%" h={12} r={6} variant="soft" />
              </div>
            ))}
          </div>

          <div className="d-card" style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Skel w={98} h={98} r={999} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Skel w="60%" h={16} r={8} />
              <Skel w="100%" h={64} r={14} variant="soft" />
            </div>
          </div>
        </div>

        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Skel w={130} h={18} r={8} />
            <Skel w={84} h={15} r={6} variant="soft" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
            {[1, 2, 3, 4, 5, 6, 7].map((d) => (
              <Skel key={d} w="100%" h={46} r={12} variant="soft" />
            ))}
          </div>
          <Skel w="55%" h={16} r={8} />
          {[1, 2, 3].map((k) => (
            <Skel key={k} w="100%" h={58} r={14} variant="soft" />
          ))}
          <Skel w="100%" h={42} r={999} />
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. MOBILE PAGE-MATCHED SHIMMER SKELETON
   ============================================================================ */
export function MobilePageSkeleton({ screen = 'dashboard' }) {
  if (screen === 'chat' || screen === 'ai-home') {
    return (
      <div className="screen" style={{ padding: '18px 16px 96px', gap: 14 }} aria-hidden="true">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Skel w={34} h={34} r={999} />
          <Skel w={140} h={18} r={8} />
          <Skel w={34} h={34} r={999} variant="soft" />
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', margin: '10px 0' }}>
          <Skel w={82} h={82} r={999} />
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Skel w="70%" h={16} r={8} />
          <Skel w="92%" h={13} r={6} variant="soft" />
          <Skel w="55%" h={13} r={6} variant="soft" />
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Skel w="84%" h={44} r={14} variant="soft" />
          <Skel w="66%" h={44} r={14} style={{ alignSelf: 'flex-end' }} />
        </div>
        <div className="card" style={{ marginTop: 'auto', padding: 12 }}>
          <Skel w="100%" h={38} r={999} variant="soft" />
        </div>
      </div>
    );
  }

  return (
    <div className="screen" aria-hidden="true">
      <div
        className="lentera-skel hero"
        style={{
          height: 128,
          borderBottomLeftRadius: 26,
          borderBottomRightRadius: 26,
          padding: '22px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          flexShrink: 0,
        }}
      >
        <Skel w={110} h={10} r={6} variant="soft" style={{ opacity: 0.55 }} />
        <Skel w={190} h={22} r={8} variant="soft" style={{ opacity: 0.72 }} />
        <Skel w={230} h={12} r={6} variant="soft" style={{ opacity: 0.55 }} />
      </div>

      <div className="screen-body overlap-header with-nav">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Skel w="54%" h={15} r={6} />
            <Skel w={36} h={15} r={6} />
          </div>
          <Skel w="100%" h={8} r={999} variant="soft" />
          <Skel w="100%" h={40} r={999} />
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Skel w={110} h={15} r={6} />
            <Skel w={72} h={13} r={6} variant="soft" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 5 }}>
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <Skel key={i} w="100%" h={36} r={10} variant="soft" />
            ))}
          </div>
          <Skel w="100%" h={50} r={14} variant="soft" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card" style={{ padding: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <Skel w={32} h={32} r={10} />
              <Skel w="70%" h={10} r={5} variant="soft" />
            </div>
          ))}
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Skel w={78} h={78} r={999} />
          <Skel w="100%" h={56} r={12} variant="soft" style={{ flex: 1 }} />
        </div>
      </div>
    </div>
  );
}
