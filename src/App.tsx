import { useEffect, useState } from 'react';
import { AdaptationLogPanel } from './components/AdaptationLogPanel';
import { BeforeAfterCompare } from './components/BeforeAfterCompare';
import { ClicksSavedBanner } from './components/ClicksSavedBanner';
import { ContextSignalsPanel } from './components/ContextSignalsPanel';
import { ControlsBar } from './components/ControlsBar';
import { DeveloperDrawer } from './components/DeveloperDrawer';
import { MorphRenderer } from './components/MorphRenderer';
import { MorphSidebar } from './components/MorphSidebar';
import { MorphTimeline } from './components/MorphTimeline';
import { TopCommandBar } from './components/TopCommandBar';
import { WhyThisLayoutPanel } from './components/WhyThisLayoutPanel';
import { useMorphStore } from './store/morphStore';

export function App() {
  const [signalsOpen, setSignalsOpen] = useState(true);
  const [whyOpen, setWhyOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [devOpen, setDevOpen] = useState(false);

  const compareMode = useMorphStore((s) => s.compareMode);
  const a11yMode = useMorphStore((s) => s.a11yMode);
  const updateScreenWidth = useMorphStore((s) => s.updateScreenWidth);

  useEffect(() => {
    const onResize = () => {
      updateScreenWidth(window.innerWidth);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [updateScreenWidth]);

  useEffect(() => {
    document.documentElement.classList.toggle('wm-a11y', a11yMode);
  }, [a11yMode]);

  return (
    <div
      className={`flex min-h-screen flex-col bg-[#09090B] text-zinc-100 ${
        a11yMode ? 'wm-a11y-root bg-black text-white' : ''
      }`}
    >
      <TopCommandBar />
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
    </div>
  );
}

export default App;
