import { WIDGET_REGISTRY } from '../registry/widgetRegistry';
import { INTENT_DEFINITIONS, partitionWidgets, type IntentDefinition } from './intents';
import type { ContextSignals, LayoutSpec } from './types';

const FALLBACK_CONFIDENCE_THRESHOLD = 0.3;
const ALERT_WIDGET_IDS = ['sla-incidents', 'fraud-alerts', 'error-rate-chart', 'failed-transactions'];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesKeyword(normalizedText: string, keyword: string): boolean {
  const escaped = escapeRegex(keyword.toLowerCase());
  const pattern = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
  return pattern.test(normalizedText);
}

interface ScoredIntent {
  definition: IntentDefinition;
  score: number;
  matchedKeywords: string[];
}

function scoreIntents(normalizedText: string): ScoredIntent[] {
  if (!normalizedText) return [];

  return INTENT_DEFINITIONS.map((definition) => {
    const matchedKeywords: string[] = [];

    // Sort longest phrases first so multi-word matches are evaluated cleanly.
    const sortedKeywords = [...definition.keywords].sort((a, b) => b.length - a.length);

    for (const kw of sortedKeywords) {
      if (matchesKeyword(normalizedText, kw)) {
        const coveredByLongerMatch = matchedKeywords.some(
          (existing) => existing.includes(kw) && existing !== kw,
        );
        if (!coveredByLongerMatch) {
          matchedKeywords.push(kw);
        }
      }
    }

    if (matchedKeywords.length === 0) {
      return { definition, score: 0, matchedKeywords: [] };
    }

    // Score: first match establishes baseline (> 0.30), extra distinct matches boost confidence.
    let rawScore = 0;
    matchedKeywords.forEach((kw, index) => {
      const isPhrase = kw.includes(' ');
      if (index === 0) {
        rawScore += isPhrase ? 0.58 : 0.42;
      } else {
        rawScore += isPhrase ? 0.22 : 0.16;
      }
    });

    return {
      definition,
      score: Math.min(0.98, Number(rawScore.toFixed(2))),
      matchedKeywords,
    };
  }).sort((a, b) => b.score - a.score);
}

function buildFullDashboardSpec(confidence: number, baseReasons: string[]): LayoutSpec {
  const sortedIds = [...WIDGET_REGISTRY]
    .sort((a, b) => b.baseWeight - a.baseWeight)
    .map((entry) => entry.id);

  return {
    intent: 'full_dashboard',
    label: 'Full Dashboard',
    confidence,
    urgency: 'low',
    density: 'focused',
    flow: sortedIds,
    secondary: [],
    hidden: [],
    navigation: ['All Widgets'],
    controls: ['Filter Category', 'Reset Density'],
    reasons: baseReasons,
  };
}

function applyContextSignals(spec: LayoutSpec, signals: ContextSignals): LayoutSpec {
  const next: LayoutSpec = {
    ...spec,
    flow: [...spec.flow],
    secondary: [...spec.secondary],
    hidden: [...spec.hidden],
    navigation: [...spec.navigation],
    controls: [...spec.controls],
    reasons: [...spec.reasons],
  };

  // 1. Urgency signal: escalate urgency and boost alert/incident widgets.
  if (signals.urgency === 'high') {
    next.urgency = 'high';
    if (next.intent === 'full_dashboard') {
      const boosted = ALERT_WIDGET_IDS.filter((id) => next.flow.includes(id));
      const rest = next.flow.filter((id) => !ALERT_WIDGET_IDS.includes(id));
      next.flow = [...boosted, ...rest];
    } else if (next.intent === 'investigate_failures') {
      // Preserve the 4-step investigate_failures flow order while promoting alert widgets in secondary.
      const boostTargets = ['sla-incidents', 'fraud-alerts'].filter(
        (id) => !next.flow.includes(id),
      );
      const remainingSecondary = next.secondary.filter((id) => !boostTargets.includes(id));
      next.secondary = [...boostTargets, ...remainingSecondary];
      next.hidden = next.hidden.filter((id) => !boostTargets.includes(id));
      if (!next.controls.includes('Escalate SEV-1 Alert')) {
        next.controls = ['Escalate SEV-1 Alert', ...next.controls];
      }
    } else {
      const primaryAlert = 'sla-incidents';
      if (!next.flow.includes(primaryAlert)) {
        next.flow = [primaryAlert, ...next.flow];
        next.navigation = ['Active Alerts', ...next.navigation];
        next.secondary = next.secondary.filter((id) => id !== primaryAlert);
        next.hidden = next.hidden.filter((id) => id !== primaryAlert);
      }
    }
    next.reasons.push('High urgency: boosted alert and incident widgets');
  } else if (signals.urgency === 'low' && next.intent === 'full_dashboard') {
    next.urgency = 'low';
  }

  // 2. Device signal: mobile forces compact density & one step at a time.
  if (signals.device === 'mobile') {
    next.density = 'compact';
    if (next.flow.length > 1) {
      const deferredSteps = next.flow.slice(1);
      next.flow = [next.flow[0]];
      next.navigation = next.navigation.length > 0 ? [next.navigation[0]] : [];
      next.secondary = [
        ...deferredSteps,
        ...next.secondary.filter((id) => !deferredSteps.includes(id)),
      ];
      if (!next.controls.includes('Next Step')) {
        next.controls.push('Next Step');
      }
    }
    next.reasons.push('Mobile device: compact density and one-step-at-a-time workflow');
  } else if (signals.device === 'tablet' && next.density === 'expanded') {
    next.density = 'focused';
    next.reasons.push('Tablet device: adjusted density from expanded to focused');
  }

  // 3. Accessibility signal: low-vision expands density & reduces widget count; reduced-motion disables transitions.
  if (signals.accessibility === 'low-vision') {
    next.density = 'expanded';
    const maxFlow = signals.device === 'mobile' ? 1 : 2;
    const maxSecondary = 2;

    const trimmedFlow = next.flow.slice(maxFlow);
    next.flow = next.flow.slice(0, maxFlow);
    next.navigation = next.navigation.slice(0, next.flow.length);

    const trimmedSecondary = next.secondary.slice(maxSecondary);
    next.secondary = next.secondary.slice(0, maxSecondary);

    const hiddenSet = new Set([...next.hidden, ...trimmedFlow, ...trimmedSecondary]);
    next.hidden = Array.from(hiddenSet);
    next.reasons.push(
      'Low-vision accessibility: expanded density and reduced visible widgets',
    );
  } else if (signals.accessibility === 'reduced-motion') {
    if (!next.controls.includes('Instant Transitions')) {
      next.controls.push('Instant Transitions');
    }
    next.reasons.push('Reduced-motion accessibility: disabled animated transitions');
  }

  return next;
}

export function detectIntent(text: string, signals: ContextSignals): LayoutSpec {
  const normalized = text.trim().toLowerCase().replace(/\s+/g, ' ');
  const scored = scoreIntents(normalized);

  if (scored.length === 0) {
    const fallbackReason = normalized
      ? 'No domain keywords matched; falling back to Full Dashboard'
      : 'Empty query; defaulting to Full Dashboard';
    return applyContextSignals(buildFullDashboardSpec(0, [fallbackReason]), signals);
  }

  const best = scored[0];
  const second = scored[1];

  let confidence = best.score;
  if (second && second.score > 0 && best.score - second.score < 0.15) {
    confidence = Math.max(0, Number((confidence - 0.08).toFixed(2)));
  }

  if (confidence < FALLBACK_CONFIDENCE_THRESHOLD) {
    return applyContextSignals(
      buildFullDashboardSpec(confidence, [
        `Confidence ${confidence.toFixed(2)} below ${FALLBACK_CONFIDENCE_THRESHOLD.toFixed(2)} threshold; falling back to Full Dashboard`,
      ]),
      signals,
    );
  }

  const roleVariation = best.definition.roleVariations[signals.role];
  const partitioned = partitionWidgets(roleVariation.flow, roleVariation.secondary);

  const reasons = [
    ...best.matchedKeywords.map((kw) => `Matched '${kw}'`),
    `Role adaptation: ${signals.role} workflow`,
  ];

  const baseSpec: LayoutSpec = {
    intent: best.definition.intent,
    label: best.definition.label,
    confidence,
    urgency: roleVariation.urgency ?? best.definition.baseSpec.urgency,
    density: roleVariation.density ?? best.definition.baseSpec.density,
    flow: partitioned.flow,
    secondary: partitioned.secondary,
    hidden: partitioned.hidden,
    navigation: roleVariation.navigation,
    controls: roleVariation.controls,
    reasons,
  };

  return applyContextSignals(baseSpec, signals);
}
