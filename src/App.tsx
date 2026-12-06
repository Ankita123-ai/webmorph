import { useEffect, useRef, useState } from 'react';
import { Monitor } from 'lucide-react';
import { AnalyzingBanner } from './components/AnalyzingBanner';
import { BeforeAfterCompare } from './components/BeforeAfterCompare';
import { CommandPalette } from './components/CommandPalette';
import { ImplicitIntentChip } from './components/ImplicitIntentChip';
import { IncidentAlertBanner } from './components/IncidentAlertBanner';
import { LowConfidenceBanner } from './components/LowConfidenceBanner';
import { MobileStickyNav } from './components/MobileStickyNav';
import { MorphRenderer } from './components/MorphRenderer';
import { MorphSidebar } from './components/MorphSidebar';
import { MorphTimeline } from './components/MorphTimeline';
import { OnboardingTour } from './components/OnboardingTour';
import { PresenterMode } from './components/PresenterMode';
import { ResumeWorkflowBanner } from './components/ResumeWorkflowBanner';
import { RightDrawer, type RightDrawerTab } from './components/RightDrawer';
import { ShortcutsModal } from './components/ShortcutsModal';
import { SubHeaderBar } from './components/SubHeaderBar';
import { ToastContainer } from './components/ToastContainer';
import { TopCommandBar } from './components/TopCommandBar';
import { getIntentAccent } from './engine/intentMetadata';
import { useContextExtensionStore } from './store/contextExtensionStore';
import { useMorphStore } from './store/morphStore';
import { useSimulationStore } from './store/simulationStore';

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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<RightDrawerTab>('signals');
  const [focusMode, setFocusMode] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [demoActive, setDemoActive] = useState(false);
  const [tourOpen, setTourOpen] = useState<boolean>(() => shouldShowTourOnMount());

  const currentSpec = useMorphStore((s) => s.currentSpec);
  const currentIntent = currentSpec.intent;
  const compareMode = useMorphStore((s) => s.compareMode);
  const a11yMode = useMorphStore((s) => s.a11yMode);
  const theme = useMorphStore((s) => s.theme);
  const updateScreenWidth = useMorphStore((s) => s.updateScreenWidth);
  const syncSystemTheme = useMorphStore((s) => s.syncSystemTheme);

  const deviceFrame = useSimulationStore((s) => s.deviceFrame);
  const setDeviceFrame = useSimulationStore((s) => s.setDeviceFrame);

  const autoDetected = useContextExtensionStore((s) => s.autoDetected);
  const a11yOverrides = useContextExtensionStore((s) => s.overrides);
  const updateAutoDetected = useContextExtensionStore((s) => s.updateAutoDetected);

  const hasMountedRef = useRef(false);

  const openOrToggleDrawerTab = (tab: RightDrawerTab) => {
    if (drawerOpen && drawerTab === tab) {
      setDrawerOpen(false);
    } else {
      setDrawerTab(tab);
      setDrawerOpen(true);
    }
  };

  useEffect(() => {
    const onResize = () => {
      if (deviceFrame === 'desktop') {
        updateScreenWidth(window.innerWidth);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [updateScreenWidth, deviceFrame]);

  useEffect(() => {
    const colorMedia = window.matchMedia('(prefers-color-scheme: light)');
    const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
    const contrastMedia = window.matchMedia('(prefers-contrast: more)');
    const pointerMedia = window.matchMedia('(pointer: coarse)');

    const syncAllMedia = () => {
      const isLight = colorMedia.matches;
      syncSystemTheme(isLight ? 'light' : 'dark');
      updateAutoDetected({
        colorScheme: isLight ? 'light' : 'dark',
        reducedMotion: motionMedia.matches,
        highContrast: contrastMedia.matches,
        coarsePointer: pointerMedia.matches,
      });
    };

    syncAllMedia();

    colorMedia.addEventListener('change', syncAllMedia);
    motionMedia.addEventListener('change', syncAllMedia);
    contrastMedia.addEventListener('change', syncAllMedia);
    pointerMedia.addEventListener('change', syncAllMedia);

    return () => {
      colorMedia.removeEventListener('change', syncAllMedia);
      motionMedia.removeEventListener('change', syncAllMedia);
      contrastMedia.removeEventListener('change', syncAllMedia);
      pointerMedia.removeEventListener('change', syncAllMedia);
    };
  }, [syncSystemTheme, updateAutoDetected]);

  const effectiveHighContrast =
    a11yOverrides.highContrast ?? autoDetected.highContrast;
  const effectiveTouch =
    a11yOverrides.coarsePointer ?? autoDetected.coarsePointer;

  useEffect(() => {
    document.documentElement.classList.toggle('wm-a11y', a11yMode);
  }, [a11yMode]);

  useEffect(() => {
    document.documentElement.classList.toggle('wm-high-contrast', effectiveHighContrast);
  }, [effectiveHighContrast]);

  useEffect(() => {
    document.documentElement.classList.toggle('wm-touch', effectiveTouch);
  }, [effectiveTouch]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', getIntentAccent(currentIntent));
  }, [currentIntent]);

  // Screen reader & keyboard UX: move focus to first workflow step after user morph
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (demoActive || currentIntent === 'full_dashboard') return;
    const id = setTimeout(() => {
      const firstStep = document.querySelector<HTMLElement>('[data-workflow-step="0"]');
      firstStep?.focus({ preventScroll: true });
    }, 60);
    return () => clearTimeout(id);
  }, [currentIntent, demoActive]);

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

      if (e.key === 'Escape') {
        setPaletteOpen(false);
        setShortcutsOpen(false);
        setDrawerOpen(false);
        return;
      }

      if (inEditable || e.ctrlKey || e.metaKey || e.altKey) return;

      const lower = e.key.toLowerCase();
      if (e.key === '?') {
        e.preventDefault();
        setPaletteOpen(false);
        setShortcutsOpen((prev) => !prev);
      } else if (lower === 's') {
        e.preventDefault();
        setDrawerTab('signals');
        setDrawerOpen((prev) => (drawerTab === 'signals' ? !prev : true));
      } else if (lower === 'w') {
        e.preventDefault();
        setDrawerTab('why');
        setDrawerOpen((prev) => (drawerTab === 'why' ? !prev : true));
      } else if (lower === 'm') {
        e.preventDefault();
        setDrawerTab('diff');
        setDrawerOpen((prev) => (drawerTab === 'diff' ? !prev : true));
      } else if (lower === 'l') {
        e.preventDefault();
        setDrawerTab('log');
        setDrawerOpen((prev) => (drawerTab === 'log' ? !prev : true));
      } else if (lower === 'e') {
        e.preventDefault();
        setDrawerTab('eval');
        setDrawerOpen((prev) => (drawerTab === 'eval' ? !prev : true));
      } else if (lower === 'd') {
        e.preventDefault();
        setDrawerTab('developer');
        setDrawerOpen((prev) => (drawerTab === 'developer' ? !prev : true));
      } else if (lower === 'i') {
        e.preventDefault();
        setDrawerTab('simulator');
        setDrawerOpen((prev) => (drawerTab === 'simulator' ? !prev : true));
      } else if (lower === 'f') {
        e.preventDefault();
        setFocusMode((prev) => {
          const next = !prev;
          if (next) setDrawerOpen(false);
          return next;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerTab]);

  const handleCloseTour = () => {
    markTourSeen();
    setTourOpen(false);
  };

  const srAnnouncement =
    currentSpec.intent === 'full_dashboard'
      ? `Layout changed to Full Dashboard: all ${currentSpec.flow.length} widgets visible.`
      : `Layout changed to ${currentSpec.label}: ${currentSpec.flow.length} steps, ${currentSpec.hidden.length} widgets hidden.`;

  const isFramed = deviceFrame !== 'desktop';
  const frameWidthClass =
    deviceFrame === 'phone'
      ? 'mx-auto my-4 w-full max-w-[390px] rounded-[24px] border-2 shadow-2xl overflow-hidden'
      : deviceFrame === 'tablet'
        ? 'mx-auto my-4 w-full max-w-[768px] rounded-[18px] border-2 shadow-2xl overflow-hidden'
        : 'mx-auto flex w-full max-w-[1680px] flex-1 flex-col lg:flex-row';

  return (
    <div
      className={`wm-accent-transition flex min-h-screen flex-col overflow-x-hidden bg-[var(--bg)] pb-10 text-[var(--text)] ${
        a11yMode ? 'wm-a11y-root bg-black text-white' : ''
      }`}
    >
      {/* Skip-to-content link for keyboard & screen reader users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-[8px] focus:bg-[var(--accent)] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Screen reader morph announcement region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {srAnnouncement}
      </div>

      <TopCommandBar
        onOpenPalette={() => setPaletteOpen(true)}
        onReplayTour={() => setTourOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        demoActive={demoActive}
        onStartDemo={() => setDemoActive(true)}
        drawerOpen={drawerOpen}
        drawerTab={drawerTab}
        onOpenDrawerTab={openOrToggleDrawerTab}
        focusMode={focusMode}
        onToggleFocusMode={() => {
          setFocusMode((prev) => {
            const next = !prev;
            if (next) setDrawerOpen(false);
            return next;
          });
        }}
      />

      <PresenterMode active={demoActive} onStop={() => setDemoActive(false)} />
      <ResumeWorkflowBanner />
      <IncidentAlertBanner />
      {!focusMode && <SubHeaderBar />}
      <AnalyzingBanner />
      <LowConfidenceBanner />

      <div
        className={frameWidthClass}
        style={
          isFramed
            ? {
                borderColor: 'var(--border-strong)',
                backgroundColor: 'var(--bg)',
                boxShadow: 'var(--shadow-elevated)',
              }
            : undefined
        }
      >
        {isFramed && (
          <div
            className="flex items-center justify-between border-b px-3 py-1.5 font-mono text-[10px] text-[var(--muted)]"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
          >
            <span>
              Device Frame · {deviceFrame === 'phone' ? 'Phone (390px)' : 'Tablet (768px)'}
            </span>
            <button
              type="button"
              onClick={() => setDeviceFrame('desktop')}
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-[var(--text)] hover:bg-white/[0.06]"
            >
              <Monitor className="h-3 w-3" />
              Desktop
            </button>
          </div>
        )}

        <div className="flex flex-1 flex-col lg:flex-row">
          {!compareMode && !focusMode && !isFramed && <MorphSidebar />}
          <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
            {compareMode ? <BeforeAfterCompare /> : <MorphRenderer />}
          </main>
        </div>
      </div>

      {!focusMode && (
        <RightDrawer
          open={drawerOpen}
          activeTab={drawerTab}
          onTabChange={setDrawerTab}
          onClose={() => setDrawerOpen(false)}
        />
      )}

      {!focusMode && <MorphTimeline />}
      <MobileStickyNav />
      <ImplicitIntentChip />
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
