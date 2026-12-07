import { useEffect, useState } from 'react';
import { Monitor } from 'lucide-react';
import { AnalyzingBanner } from './components/AnalyzingBanner';
import { CommandPalette } from './components/CommandPalette';
import { ImplicitIntentChip } from './components/ImplicitIntentChip';
import { IncidentAlertBanner } from './components/IncidentAlertBanner';
import { LowConfidenceBanner } from './components/LowConfidenceBanner';
import { MorphRenderer } from './components/MorphRenderer';
import { OnboardingTour } from './components/OnboardingTour';
import { OverviewPage } from './components/OverviewPage';
import { HistoryPage } from './components/pages/HistoryPage';
import { InsightsPage } from './components/pages/InsightsPage';
import { SettingsPage } from './components/pages/SettingsPage';
import { SignalsPage } from './components/pages/SignalsPage';
import { PresenterMode } from './components/PresenterMode';
import { ShortcutsModal } from './components/ShortcutsModal';
import { ToastContainer } from './components/ToastContainer';
import { WelcomeBackCard } from './components/WelcomeBackCard';
import { PageHeader } from './components/WorkspacePageHeader';
import {
  APP_PAGE_META,
  resolveAppPage,
} from './components/workspacePageMeta';
import { WorkspacePage } from './components/WorkspacePage';
import { WorkspaceSidebar } from './components/WorkspaceSidebar';
import { WorkspaceTopBar } from './components/WorkspaceTopBar';
import { getIntentAccent } from './engine/intentMetadata';
import { navigate } from './router';
import { useMorphStore } from './store/morphStore';
import { useSimulationStore } from './store/simulationStore';
import { useUserMemoryStore } from './store/userMemoryStore';

interface AppProps {
  page?: string;
}

export function App({ page }: AppProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [demoActive, setDemoActive] = useState(false);
  const [tourOpen, setTourOpen] = useState<boolean>(
    () => !useUserMemoryStore.getState().onboardingDone,
  );

  const currentIntent = useMorphStore((s) => s.currentSpec.intent);
  const a11yMode = useMorphStore((s) => s.a11yMode);
  const theme = useMorphStore((s) => s.theme);
  const updateScreenWidth = useMorphStore((s) => s.updateScreenWidth);
  const syncSystemTheme = useMorphStore((s) => s.syncSystemTheme);

  const deviceFrame = useSimulationStore((s) => s.deviceFrame);
  const setDeviceFrame = useSimulationStore((s) => s.setDeviceFrame);

  const activePage = page
    ? resolveAppPage(page)
    : currentIntent === 'full_dashboard'
      ? 'overview'
      : 'workspace';
  const pageMeta = APP_PAGE_META[activePage];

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

      if (e.key === 'Escape') {
        setPaletteOpen(false);
        setShortcutsOpen(false);
        setMobileSidebarOpen(false);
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
        navigate('/app/signals');
      } else if (lower === 'w') {
        e.preventDefault();
        navigate('/app/insights');
      } else if (lower === 'l') {
        e.preventDefault();
        navigate('/app/history');
      } else if (lower === 'd') {
        e.preventDefault();
        navigate('/app/settings');
      } else if (lower === 'f') {
        e.preventDefault();
        setFocusMode((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleCloseTour = () => {
    useUserMemoryStore.getState().markOnboardingDone();
    setTourOpen(false);
  };

  const isFramed = deviceFrame !== 'desktop';
  const frameWidthClass =
    deviceFrame === 'phone'
      ? 'mx-auto my-4 w-full max-w-[390px] rounded-[24px] border-2 shadow-2xl overflow-hidden'
      : deviceFrame === 'tablet'
        ? 'mx-auto my-4 w-full max-w-[768px] rounded-[18px] border-2 shadow-2xl overflow-hidden'
        : 'flex min-w-0 flex-1 flex-col';

  return (
    <div
      className={`wm-accent-transition flex min-h-screen overflow-x-hidden bg-[var(--bg)] text-[var(--text)] ${
        a11yMode ? 'wm-a11y-root bg-black text-white' : ''
      }`}
    >
      {!focusMode && !isFramed && (
        <WorkspaceSidebar
          activePage={activePage}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {!focusMode && (
          <WorkspaceTopBar
            activePage={activePage}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            onOpenPalette={() => setPaletteOpen(true)}
            demoActive={demoActive}
            onStartDemo={() => setDemoActive(true)}
            onAfterMorphNavigate={() => navigate('/app/workspace')}
          />
        )}

        <PresenterMode active={demoActive} onStop={() => setDemoActive(false)} />
        {!focusMode && <WelcomeBackCard />}
        {!focusMode && <IncidentAlertBanner />}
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

          <main className="mx-auto w-full max-w-[1600px] min-w-0 flex-1 px-4 py-6 sm:px-6">
            {!focusMode && (
              <PageHeader
                kicker={pageMeta.kicker}
                title={pageMeta.title}
                subtitle={pageMeta.subtitle}
              />
            )}
            {activePage === 'overview' && !focusMode ? (
              <OverviewPage onMorphToWorkspace={() => navigate('/app/workspace')} />
            ) : activePage === 'workspace' || focusMode ? (
              <WorkspacePage
                focusMode={focusMode}
                onExitFocusMode={() => setFocusMode(false)}
              />
            ) : activePage === 'signals' ? (
              <SignalsPage />
            ) : activePage === 'insights' ? (
              <InsightsPage />
            ) : activePage === 'history' ? (
              <HistoryPage />
            ) : activePage === 'settings' ? (
              <SettingsPage
                onReplayTour={() => setTourOpen(true)}
                onOpenShortcuts={() => setShortcutsOpen(true)}
              />
            ) : (
              <MorphRenderer />
            )}
          </main>
        </div>
      </div>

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
