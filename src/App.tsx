import { useState } from 'react';
import { DashboardHeader, type LayoutPreset } from './components/DashboardHeader';
import { FullDashboardGrid } from './components/FullDashboardGrid';
import { IntentTestConsole } from './components/IntentTestConsole';
import { WIDGET_REGISTRY } from './registry/widgetRegistry';
import type { WidgetSize } from './types/widget';

export function App() {
  const [globalPreset, setGlobalPreset] = useState<LayoutPreset>('default');
  const [sizeOverrides, setSizeOverrides] = useState<Record<string, WidgetSize>>({});

  const handlePresetChange = (preset: LayoutPreset) => {
    setGlobalPreset(preset);
    setSizeOverrides({});
  };

  const handleWidgetSizeChange = (id: string, nextSize: WidgetSize) => {
    setSizeOverrides((prev) => ({ ...prev, [id]: nextSize }));
  };

  const handleResetSizes = () => {
    setGlobalPreset('default');
    setSizeOverrides({});
  };

  const hasCustomSizes =
    globalPreset !== 'default' || Object.keys(sizeOverrides).length > 0;

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      <DashboardHeader
        totalWidgets={WIDGET_REGISTRY.length}
        activePreset={globalPreset}
        onPresetChange={handlePresetChange}
        hasCustomSizes={hasCustomSizes}
        onResetSizes={handleResetSizes}
      />
      <IntentTestConsole />
      <FullDashboardGrid
        sizeOverrides={sizeOverrides}
        globalPreset={globalPreset}
        onWidgetSizeChange={handleWidgetSizeChange}
      />
    </div>
  );
}

export default App;
