import { useEffect, useState } from 'react';
import { AdaptationLogPanel } from './components/AdaptationLogPanel';
import { AnalyzingBanner } from './components/AnalyzingBanner';
import { BeforeAfterCompare } from './components/BeforeAfterCompare';
import { ClicksSavedBanner } from './components/ClicksSavedBanner';
import { CommandPalette } from './components/CommandPalette';
import { ConfidenceVerifyBanner } from './components/ConfidenceVerifyBanner';
import { ContextSignalsPanel } from './components/ContextSignalsPanel';
import { ControlsBar } from './components/ControlsBar';
import { DeveloperDrawer } from './components/DeveloperDrawer';
import { LowConfidenceBanner } from './components/LowConfidenceBanner';
import { MetricsStrip } from './components/MetricsStrip';
import { MobileStickyNav } from './components/MobileStickyNav';
import { MorphRenderer } from './components/MorphRenderer';
import { MorphSidebar } from './components/MorphSidebar';
import { MorphTimeline } from './components/MorphTimeline';
import { OnboardingTour } from './components/OnboardingTour';
import { PresenterMode } from './components/PresenterMode';
import { ShortcutsModal } from './components/ShortcutsModal';
import { ToastContainer } from './components/ToastContainer';
import { TopCommandBar } from './components/TopCommandBar';
import { WhyThisLayoutPanel } from './components/WhyThisLayoutPanel';
import { getIntentAccent } from './engine/intentMetadata';
import { useMorphStore } from './store/morphStore';

const TOUR_STORAGE_KEY = 'webmorph_tour_seen_v1';

function shouldShowTourOnMount(): boolean {
  try {
    return window.localStorage.getItem(TOUR_STORAGE_KEY) !== '1';
  } catch {
    return false;
  }
}

function markTourSeen(): void {
  try {
    window.localStorage.setItem(TOUR_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors
  }
}

export function App() {
  const [signalsOpen, setSignalsOpen] = useState(true);
  const [whyOpen, setWhyOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [devOpen, setDevOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [demoActive, setDemoActive] = useState(false);
  const [tourOpen, setTourOpen] = useState<boolean>(() => shouldShowTourOnMount());

  const currentIntent = useMorphStore((s) => s.currentSpec.intent);
  const compareMode = useMorphStore((s) => s.compareMode);
  const a11yMode = useMorphStore((s) => s.a11yMode);
  const theme = useMorphStore((s) => s.theme);
  const updateScreenWidth = useMorphStore((s) => s.updateScreenWidth);
  const syncSystemTheme = useMorphStore((s) => s.syncSystemTheme);

  useEffect(() => {
    const onResize = () => {
      updateScreenWidth(window.innerWidth);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [updateScreenWidth]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = (e: MediaQueryListEvent) => {
      syncSystemTheme(e.matches ? 'light' : 'dark');
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [syncSystemTheme]);

  useEffect(() => {
    document.documentElement.classList.toggle('wm-a11y', a11yMode);
  }, [a11yMode]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', getIntentAccent(currentIntent));
  }, [currentIntent]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShortcutsOpen(false);
        setPaletteOpen((prev) => !prev);
        return;
      }

      const target = e.target;
      const inEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement;

      if (e.key === '?' && !inEditable) {
        e.preventDefault();
        setPaletteOpen(false);
        setShortcutsOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
        setShortcutsOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleCloseTour = () => {
    markTourSeen();
    setTourOpen(false);
  };

  return (
    <div
      className={`wm-accent-transition flex min-h-screen flex-col overflow-x-hidden bg-[var(--bg)] pb-16 text-[var(--text)] md:pb-0 ${
        a11yMode ? 'wm-a11y-root bg-black text-white' : ''
      }`}
    >
      <TopCommandBar
        onOpenPalette={() => setPaletteOpen(true)}
        onReplayTour={() => setTourOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        demoActive={demoActive}
        onStartDemo={() => setDemoActive(true)}
      />
      <PresenterMode active={demoActive} onStop={() => setDemoActive(false)} />
      <ControlsBar
        signalsOpen={signalsOpen}
        onToggleSignals={() => setSignalsOpen((prev) => !prev)}
        whyOpen={whyOpen}
        onToggleWhy={() => setWhyOpen((prev) => !prev)}
        logOpen={logOpen}
        onToggleLog={() => setLogOpen((prev) => !prev)}
        devOpen={devOpen}
        onToggleDev={() => setDevOpen((prev) => !prev)}
      />
      <MetricsStrip />
      <AnalyzingBanner />
      <LowConfidenceBanner />
      <ConfidenceVerifyBanner />
      <ClicksSavedBanner />
      <MorphTimeline />
      <ContextSignalsPanel
        open={signalsOpen}
        onClose={() => setSignalsOpen(false)}
      />
      <WhyThisLayoutPanel open={whyOpen} onClose={() => setWhyOpen(false)} />
      <AdaptationLogPanel open={logOpen} onClose={() => setLogOpen(false)} />

      <div className="mx-auto flex w-full max-w-[1680px] flex-1 flex-col lg:flex-row">
        {!compareMode && <MorphSidebar />}
        <main className="min-w-0 flex-1">
          {compareMode ? <BeforeAfterCompare /> : <MorphRenderer />}
        </main>
      </div>

      <DeveloperDrawer open={devOpen} onClose={() => setDevOpen(false)} />
      <MobileStickyNav />
      <ToastContainer />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onReplayTour={() => setTourOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
      />
      <ShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
      <OnboardingTour open={tourOpen} onClose={handleCloseTour} />
    </div>
  );
}

export default App;
