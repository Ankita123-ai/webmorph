export type UrgencyLevel = 'low' | 'medium' | 'high';

export type LayoutDensity = 'compact' | 'focused' | 'expanded';

export type DeviceType = 'desktop' | 'tablet' | 'mobile';

export type ScreenSpaceTier = 'constrained' | 'medium' | 'wide';

export type AccessibilityMode = 'none' | 'low-vision' | 'reduced-motion';

export type UserRole = 'ops-engineer' | 'executive' | 'support-agent';

export interface ContextSignals {
  device: DeviceType;
  urgency: UrgencyLevel;
  accessibility: AccessibilityMode;
  role: UserRole;
  screenWidth: number;
  screenSpace: ScreenSpaceTier;
}

export interface WidgetScoreBreakdown {
  widgetId: string;
  baseWeight: number;
  intentMatch: number;
  urgencyBoost: number;
  userFeedback: number;
  finalScore: number;
  pinned: boolean;
  tier: 'flow' | 'secondary' | 'hidden';
}

export interface LayoutSpec {
  intent: string;
  label: string;
  confidence: number;
  urgency: UrgencyLevel;
  density: LayoutDensity;
  flow: string[];
  secondary: string[];
  hidden: string[];
  navigation: string[];
  controls: string[];
  reasons: string[];
  scoreBreakdowns: WidgetScoreBreakdown[];
}

const URGENCY_VALUES: readonly UrgencyLevel[] = ['low', 'medium', 'high'];
const DENSITY_VALUES: readonly LayoutDensity[] = ['compact', 'focused', 'expanded'];
const DEVICE_VALUES: readonly DeviceType[] = ['desktop', 'tablet', 'mobile'];
const SCREEN_SPACE_VALUES: readonly ScreenSpaceTier[] = ['constrained', 'medium', 'wide'];
const ACCESSIBILITY_VALUES: readonly AccessibilityMode[] = [
  'none',
  'low-vision',
  'reduced-motion',
];
const ROLE_VALUES: readonly UserRole[] = [
  'ops-engineer',
  'executive',
  'support-agent',
];

export function classifyScreenSpace(width: number): ScreenSpaceTier {
  if (width < 768) return 'constrained';
  if (width < 1280) return 'medium';
  return 'wide';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export function isUrgencyLevel(value: unknown): value is UrgencyLevel {
  return typeof value === 'string' && URGENCY_VALUES.includes(value as UrgencyLevel);
}

export function isLayoutDensity(value: unknown): value is LayoutDensity {
  return typeof value === 'string' && DENSITY_VALUES.includes(value as LayoutDensity);
}

export function isDeviceType(value: unknown): value is DeviceType {
  return typeof value === 'string' && DEVICE_VALUES.includes(value as DeviceType);
}

export function isScreenSpaceTier(value: unknown): value is ScreenSpaceTier {
  return (
    typeof value === 'string' &&
    SCREEN_SPACE_VALUES.includes(value as ScreenSpaceTier)
  );
}

export function isAccessibilityMode(value: unknown): value is AccessibilityMode {
  return (
    typeof value === 'string' &&
    ACCESSIBILITY_VALUES.includes(value as AccessibilityMode)
  );
}

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && ROLE_VALUES.includes(value as UserRole);
}

export function isContextSignals(value: unknown): value is ContextSignals {
  if (!isRecord(value)) return false;
  return (
    isDeviceType(value.device) &&
    isUrgencyLevel(value.urgency) &&
    isAccessibilityMode(value.accessibility) &&
    isUserRole(value.role) &&
    typeof value.screenWidth === 'number' &&
    Number.isFinite(value.screenWidth) &&
    isScreenSpaceTier(value.screenSpace)
  );
}

export function isWidgetScoreBreakdown(value: unknown): value is WidgetScoreBreakdown {
  if (!isRecord(value)) return false;
  return (
    typeof value.widgetId === 'string' &&
    typeof value.baseWeight === 'number' &&
    typeof value.intentMatch === 'number' &&
    typeof value.urgencyBoost === 'number' &&
    typeof value.userFeedback === 'number' &&
    typeof value.finalScore === 'number' &&
    typeof value.pinned === 'boolean' &&
    (value.tier === 'flow' || value.tier === 'secondary' || value.tier === 'hidden')
  );
}

export function isLayoutSpec(value: unknown): value is LayoutSpec {
  if (!isRecord(value)) return false;
  return (
    typeof value.intent === 'string' &&
    typeof value.label === 'string' &&
    typeof value.confidence === 'number' &&
    Number.isFinite(value.confidence) &&
    value.confidence >= 0 &&
    value.confidence <= 1 &&
    isUrgencyLevel(value.urgency) &&
    isLayoutDensity(value.density) &&
    isStringArray(value.flow) &&
    isStringArray(value.secondary) &&
    isStringArray(value.hidden) &&
    isStringArray(value.navigation) &&
    isStringArray(value.controls) &&
    isStringArray(value.reasons) &&
    Array.isArray(value.scoreBreakdowns) &&
    value.scoreBreakdowns.every(isWidgetScoreBreakdown)
  );
}
