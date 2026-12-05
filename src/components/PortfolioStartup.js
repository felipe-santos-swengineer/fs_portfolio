import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import PortfolioOpening, { loadPortfolioLanguage } from './PortfolioOpening';
import { loadAccessibilitySettings } from './AccessibilitySettings';

export default function PortfolioStartup() {
  const [App, setApp] = useState(null);
  const [mapReady, setMapReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const appRoot = useRef(null);
  const en = loadPortfolioLanguage() === 'en-US';
  const reduceMotion = loadAccessibilitySettings().motion === 'reduce';
  const reportMapReady = useCallback(ready => {
    setMapReady(ready);
    if (!ready) setLoading(true);
  }, []);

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
    if (!mapReady || !loading) return;
    const motionDisabled = reduceMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setLoading(false), motionDisabled ? 0 : 650);
    return () => window.clearTimeout(timer);
  }, [loading, mapReady, reduceMotion]);

  useLayoutEffect(() => {
    if (loading || document.activeElement !== document.body) return;
    const canvas = Array.from(appRoot.current.querySelectorAll('canvas[data-map-frame-ready][tabindex]'))
      .find(element => !element.closest('[hidden]'));
    (canvas ?? appRoot.current.querySelector('main[tabindex]'))?.focus({ preventScroll: true });
  }, [loading]);

  return <>
    {App && <div ref={appRoot} inert={loading || undefined} aria-hidden={loading || undefined}>
      <App showOpening onMapReady={reportMapReady} />
    </div>}
    {loading && <PortfolioOpening overlay en={en} journeyReady={mapReady} failed={failed} reduceMotion={reduceMotion} />}
  </>;
}
