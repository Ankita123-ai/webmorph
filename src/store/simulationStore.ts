import { create } from 'zustand';
import { useMorphStore } from './morphStore';

export type DeviceFrameMode = 'desktop' | 'tablet' | 'phone';

interface SimulationState {
  incidentActive: boolean;
  incidentProgress: number; // 0..1 over ~5s
  slaBreached: boolean;
  slaAlertDismissed: boolean;
  deviceFrame: DeviceFrameMode;
  startIncident: () => void;
  resolveIncident: () => void;
  dismissSlaAlert: () => void;
  setDeviceFrame: (frame: DeviceFrameMode) => void;
}

let incidentInterval: ReturnType<typeof setInterval> | null = null;

function stopIncidentTimer() {
  if (incidentInterval) {
    clearInterval(incidentInterval);
    incidentInterval = null;
  }
}

export const useSimulationStore = create<SimulationState>((set, get) => ({
  incidentActive: false,
  incidentProgress: 0,
  slaBreached: false,
  slaAlertDismissed: false,
  deviceFrame: 'desktop',

  startIncident: () => {
    stopIncidentTimer();
    set({
      incidentActive: true,
      incidentProgress: 0.1,
      slaBreached: false,
      slaAlertDismissed: false,
    });

    const morph = useMorphStore.getState();
    morph.addToast('Simulating upstream acquirer 5xx spike...', 'warning');

    const startTime = Date.now();
    const durationMs = 5000;

    incidentInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(1, Number((elapsed / durationMs).toFixed(2)));
      const prevBreached = get().slaBreached;
      const breached = progress >= 0.35;

      set({
        incidentProgress: progress,
        slaBreached: breached,
      });

      if (breached && !prevBreached) {
        useMorphStore.getState().setSignals({ urgency: 'high' });
        useMorphStore
          .getState()
          .addToast('Error rate crossed 0.50% SLA — urgency set to HIGH', 'warning');
      }

      if (progress >= 1) {
        stopIncidentTimer();
      }
    }, 250);
  },

  resolveIncident: () => {
    stopIncidentTimer();
    set({
      incidentActive: false,
      incidentProgress: 0,
      slaBreached: false,
      slaAlertDismissed: false,
    });
    const morph = useMorphStore.getState();
    morph.setSignals({ urgency: 'medium' });
    morph.addToast('Incident resolved — error rate & urgency restored', 'success');
  },

  dismissSlaAlert: () => {
    set({ slaAlertDismissed: true });
  },

  setDeviceFrame: (frame: DeviceFrameMode) => {
    set({ deviceFrame: frame });
    const morph = useMorphStore.getState();
    if (frame === 'phone') {
      morph.setSignals({ device: 'mobile', screenWidth: 390 });
    } else if (frame === 'tablet') {
      morph.setSignals({ device: 'tablet', screenWidth: 768 });
    } else {
      const w = typeof window !== 'undefined' ? window.innerWidth : 1280;
      morph.setSignals({ device: 'desktop', screenWidth: w });
    }
  },
}));
