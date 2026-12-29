import React, { useState, useEffect } from 'react';
import { Monitor, Smartphone } from 'lucide-react';
import { LenteraProvider, useLentera } from './context/LenteraContext.jsx';
import { SplashLoader } from './components/LoadingUI.jsx';
import DesktopApp from './desktop/DesktopApp.jsx';
import MobileApp from './MobileApp.jsx';

const MOBILE_BREAKPOINT = 768;

function AppStage({ activeMode, setManualMode }) {
  const { authReady } = useLentera();
  const [minSplashElapsed, setMinSplashElapsed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMinSplashElapsed(true), 1350);
    return () => clearTimeout(t);
  }, []);

  const showSplash = !minSplashElapsed || !authReady;

  return (
    <>
      <SplashLoader visible={showSplash} />

      {activeMode === 'mobile' ? <MobileApp /> : <DesktopApp />}

      <div className="view-switcher" role="group" aria-label="Pilih tampilan">
        <button
          type="button"
          className={activeMode === 'desktop' ? 'active' : ''}
          onClick={() => setManualMode('desktop')}
        >
          <Monitor size={14} />
          Desktop
        </button>
        <button
          type="button"
          className={activeMode === 'mobile' ? 'active' : ''}
          onClick={() => setManualMode('mobile')}
        >
          <Smartphone size={14} />
          Mobile
        </button>
      </div>
    </>
  );
}

export default function App() {
  const [isNarrow, setIsNarrow] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT : false
  );
  const [manualMode, setManualMode] = useState(null);

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = (e) => setIsNarrow(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const activeMode = manualMode ?? (isNarrow ? 'mobile' : 'desktop');

  return (
    <LenteraProvider>
      <AppStage activeMode={activeMode} setManualMode={setManualMode} />
    </LenteraProvider>
  );
}
