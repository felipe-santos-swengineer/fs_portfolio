import { useEffect, useState } from 'react';
import PortfolioOpening, { loadPortfolioLanguage } from './PortfolioOpening';
import { loadAccessibilitySettings } from './AccessibilitySettings';

export default function PortfolioStartup() {
  const [App, setApp] = useState(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const en = loadPortfolioLanguage() === 'en-US';

  useEffect(() => {
    let cancelled = false;
    import('../App').then(({ default: LoadedApp }) => {
      if (!cancelled) setApp(() => LoadedApp);
    }).catch(() => {
      if (!cancelled) setFailed(true);
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!App) return;
    const timer = window.setTimeout(() => setReady(true), 650);
    return () => window.clearTimeout(timer);
  }, [App]);

  if (ready) return <App showOpening />;
  return <PortfolioOpening en={en} journeyReady={Boolean(App)} failed={failed}
    reduceMotion={loadAccessibilitySettings().motion === 'reduce'} />;
}
