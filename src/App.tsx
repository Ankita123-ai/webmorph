import { useState } from 'react';
import { AdaptationLogPanel } from './components/AdaptationLogPanel';
import { ControlsBar } from './components/ControlsBar';
import { DeveloperDrawer } from './components/DeveloperDrawer';
import { MorphRenderer } from './components/MorphRenderer';
import { MorphSidebar } from './components/MorphSidebar';
import { TopCommandBar } from './components/TopCommandBar';
import { WhyThisLayoutPanel } from './components/WhyThisLayoutPanel';

export function App() {
  const [whyOpen, setWhyOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [devOpen, setDevOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#09090B] text-zinc-100">
      <TopCommandBar />
      <ControlsBar
        whyOpen={whyOpen}
        onToggleWhy={() => setWhyOpen((prev) => !prev)}
        logOpen={logOpen}
        onToggleLog={() => setLogOpen((prev) => !prev)}
        devOpen={devOpen}
        onToggleDev={() => setDevOpen((prev) => !prev)}
      />
      <WhyThisLayoutPanel open={whyOpen} onClose={() => setWhyOpen(false)} />
      <AdaptationLogPanel open={logOpen} onClose={() => setLogOpen(false)} />

      <div className="mx-auto flex w-full max-w-[1680px] flex-1 flex-col lg:flex-row">
        <MorphSidebar />
        <main className="flex-1 min-w-0">
          <MorphRenderer />
        </main>
      </div>

      <DeveloperDrawer open={devOpen} onClose={() => setDevOpen(false)} />
    </div>
  );
}

export default App;
