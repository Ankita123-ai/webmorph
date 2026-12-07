export type AppPageId =
  | 'overview'
  | 'workspace'
  | 'signals'
  | 'insights'
  | 'history'
  | 'settings';

export function resolveAppPage(rawPage?: string): AppPageId {
  switch (rawPage) {
    case 'workspace':
    case 'signals':
    case 'insights':
    case 'history':
    case 'settings':
    case 'overview':
      return rawPage;
    default:
      return 'overview';
  }
}

export const APP_PAGE_META: Record<
  AppPageId,
  { breadcrumb: string; kicker: string; title: string; subtitle: string }
> = {
  overview: {
    breadcrumb: 'Overview',
    kicker: 'BASELINE · 20 PAYMENTS WIDGETS',
    title: 'Payments Operations Overview',
    subtitle:
      'Browse telemetry by category slider or enter a goal above to morph the workspace.',
  },
  workspace: {
    breadcrumb: 'Workspace',
    kicker: 'INTENT WORKFLOW · ADAPTIVE VIEW',
    title: 'Focused Task Workspace',
    subtitle:
      'Step through your morphed workflow one focused action at a time with context on demand.',
  },
  signals: {
    breadcrumb: 'Signals',
    kicker: 'CONTEXT ENGINE · 7 INPUT FACTORS',
    title: 'Context Signals',
    subtitle:
      'Inspect live context scores and override role, device, urgency, or accessibility signals.',
  },
  insights: {
    breadcrumb: 'Insights',
    kicker: 'EXPLAINABILITY · PROOF & COMPARISON',
    title: 'Layout Insights',
    subtitle:
      'Compare clicks saved, review why each widget was shown or hidden, and inspect morph diffs.',
  },
  history: {
    breadcrumb: 'History',
    kicker: 'MEMORY · TIMELINE & ADAPTATION LOG',
    title: 'Session History',
    subtitle:
      'Step backward or forward through morphed states and review feedback weights learned locally.',
  },
  settings: {
    breadcrumb: 'Settings',
    kicker: 'PREFERENCES · INTERFACE & RUNTIME',
    title: 'Workspace Settings',
    subtitle:
      'Configure persona, theme, voice language, accessibility density, learning reset, and JSON spec.',
  },
};
