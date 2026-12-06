import { WIDGET_REGISTRY, getWidgetById } from '../registry/widgetRegistry';
import type { FeedbackSnapshot } from '../store/feedbackStore';
import { INTENT_DEFINITIONS, partitionWidgets, type IntentDefinition } from './intents';
import type { ContextSignals, LayoutSpec, WidgetScoreBreakdown } from './types';

const FALLBACK_CONFIDENCE_THRESHOLD = 0.3;
const ALERT_WIDGET_IDS = ['sla-incidents', 'fraud-alerts', 'error-rate-chart', 'failed-transactions'];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesKeyword(normalizedText: string, keyword: string): boolean {
  const escaped = escapeRegex(keyword.toLowerCase());
  const pattern = new RegExp(
    `(^|[\\s.,!?;:'"()\\[\\]{}])${escaped}($|[\\s.,!?;:'"()\\[\\]{}])`,
    'iu',
  );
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

function buildFullDashboardSpec(
  confidence: number,
  baseReasons: string[],
): Omit<LayoutSpec, 'scoreBreakdowns'> {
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

function applyContextSignals(
  spec: Omit<LayoutSpec, 'scoreBreakdowns'>,
  signals: ContextSignals,
): Omit<LayoutSpec, 'scoreBreakdowns'> {
  const next: Omit<LayoutSpec, 'scoreBreakdowns'> = {
    ...spec,
    flow: [...spec.flow],
    secondary: [...spec.secondary],
    hidden: [...spec.hidden],
    navigation: [...spec.navigation],
    controls: [...spec.controls],
    reasons: [...spec.reasons],
  };

  if (signals.urgency === 'high') {
    next.urgency = 'high';
    if (next.intent === 'full_dashboard') {
      const boosted = ALERT_WIDGET_IDS.filter((id) => next.flow.includes(id));
      const rest = next.flow.filter((id) => !ALERT_WIDGET_IDS.includes(id));
      next.flow = [...boosted, ...rest];
    } else if (next.intent === 'investigate_failures') {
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

  if (signals.device === 'mobile') {
    next.density = 'compact';
    if (next.flow.length > 1 && next.intent !== 'full_dashboard') {
      if (!next.controls.includes('Next Step')) {
        next.controls.push('Next Step');
      }
    }
    next.reasons.push('Mobile device: compact density and one-step-at-a-time workflow');
  } else if (signals.device === 'tablet' && next.density === 'expanded') {
    next.density = 'focused';
    next.reasons.push('Tablet device: adjusted density from expanded to focused');
  }

  if (signals.screenSpace === 'constrained' && signals.device !== 'mobile') {
    next.density = 'compact';
    next.reasons.push(
      `Screen space (${signals.screenWidth}px): constrained width switched density to compact`,
    );
  } else if (signals.screenSpace === 'medium' && next.density === 'expanded') {
    next.density = 'focused';
    next.reasons.push(
      `Screen space (${signals.screenWidth}px): medium width tightened density to focused`,
    );
  }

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

function applyFeedbackAndRanking(
  spec: Omit<LayoutSpec, 'scoreBreakdowns'>,
  signals: ContextSignals,
  baseFlowIds: Set<string>,
  baseSecondaryIds: Set<string>,
  feedback?: FeedbackSnapshot,
): LayoutSpec {
  const intent = spec.intent;
  const intentAdjustments = feedback?.adjustments[intent] ?? {};
  const intentPinned = feedback?.pinned[intent] ?? {};
  const intentCounts = feedback?.counts[intent] ?? {};

  const scoreById: Record<string, Omit<WidgetScoreBreakdown, 'tier'>> = {};

  for (const entry of WIDGET_REGISTRY) {
    const baseWeight = Number(entry.baseWeight.toFixed(2));
    const intentMatch =
      intent === 'full_dashboard'
        ? 0
        : baseFlowIds.has(entry.id)
          ? 0.5
          : baseSecondaryIds.has(entry.id)
            ? 0.25
            : 0;
    const urgencyBoost =
      (signals.urgency === 'high' || spec.urgency === 'high') &&
      ALERT_WIDGET_IDS.includes(entry.id)
        ? 0.35
        : 0;
    const userFeedback = Number((intentAdjustments[entry.id] ?? 0).toFixed(2));
    const finalScore = Number(
      (baseWeight + intentMatch + urgencyBoost + userFeedback).toFixed(2),
    );

    scoreById[entry.id] = {
      widgetId: entry.id,
      baseWeight,
      intentMatch,
      urgencyBoost,
      userFeedback,
      finalScore,
      pinned: Boolean(intentPinned[entry.id]),
    };
  }

  // Pair existing flow widgets with their navigation labels before re-ranking.
  const navMap = new Map<string, string>();
  spec.flow.forEach((id, idx) => {
    navMap.set(id, spec.navigation[idx] ?? getWidgetById(id)?.title ?? id);
  });

  let nextFlow = [...spec.flow];
  let nextSecondary = [...spec.secondary];
  let nextHidden = [...spec.hidden];

  let pinnedPromotedCount = 0;
  let deprioritizedCount = 0;

  // Apply pin overrides (pinned widgets always appear in flow) and hide penalties.
  for (const entry of WIDGET_REGISTRY) {
    const id = entry.id;
    const isPinned = Boolean(intentPinned[id]);
    const hideCount = intentCounts[id]?.hide ?? 0;
    const delta = intentAdjustments[id] ?? 0;

    if (isPinned) {
      if (!nextFlow.includes(id)) {
        nextFlow.push(id);
        navMap.set(id, `Pinned · ${entry.title}`);
        pinnedPromotedCount += 1;
      }
      nextSecondary = nextSecondary.filter((x) => x !== id);
      nextHidden = nextHidden.filter((x) => x !== id);
      continue;
    }

    // Repeatedly hidden widgets drop to secondary or hidden for that intent.
    if (hideCount >= 2 || delta <= -0.8) {
      if (nextFlow.includes(id) || nextSecondary.includes(id)) {
        deprioritizedCount += 1;
      }
      nextFlow = nextFlow.filter((x) => x !== id);
      nextSecondary = nextSecondary.filter((x) => x !== id);
      if (!nextHidden.includes(id)) {
        nextHidden.push(id);
      }
    } else if (hideCount === 1 || delta <= -0.4) {
      if (nextFlow.includes(id)) {
        deprioritizedCount += 1;
        nextFlow = nextFlow.filter((x) => x !== id);
        if (!nextSecondary.includes(id) && !nextHidden.includes(id)) {
          nextSecondary.unshift(id);
        }
      }
    }
  }

  // Sort flow: in full_dashboard rank strictly by (pinned desc, finalScore desc);
  // in focused intents preserve workflow order for base steps and sort extra pinned/boosted items.
  if (intent === 'full_dashboard') {
    nextFlow.sort((a, b) => {
      const pinDiff = Number(scoreById[b].pinned) - Number(scoreById[a].pinned);
      if (pinDiff !== 0) return pinDiff;
      return scoreById[b].finalScore - scoreById[a].finalScore;
    });
  } else {
    const baseOrder = new Map<string, number>();
    spec.flow.forEach((id, idx) => baseOrder.set(id, idx));

    nextFlow.sort((a, b) => {
      const aPinned = scoreById[a].pinned;
      const bPinned = scoreById[b].pinned;
      const aIsBase = baseOrder.has(a);
      const bIsBase = baseOrder.has(b);

      if (aIsBase && bIsBase) {
        return (baseOrder.get(a) ?? 0) - (baseOrder.get(b) ?? 0);
      }
      if (aIsBase !== bIsBase) {
        // Pinned additions appear right after core steps (or before if base flow empty)
        return aIsBase ? -1 : 1;
      }
      if (aPinned !== bPinned) return Number(bPinned) - Number(aPinned);
      return scoreById[b].finalScore - scoreById[a].finalScore;
    });
  }

  nextSecondary.sort((a, b) => scoreById[b].finalScore - scoreById[a].finalScore);
  nextHidden.sort((a, b) => scoreById[b].finalScore - scoreById[a].finalScore);

  const nextNavigation =
    intent === 'full_dashboard'
      ? ['All Widgets']
      : nextFlow.map((id, idx) => navMap.get(id) ?? `Step ${idx + 1}`);

  const nextReasons = [...spec.reasons];
  if (pinnedPromotedCount > 0 || deprioritizedCount > 0) {
    const parts: string[] = [];
    if (pinnedPromotedCount > 0) parts.push(`${pinnedPromotedCount} pinned to flow`);
    if (deprioritizedCount > 0) parts.push(`${deprioritizedCount} deprioritized`);
    nextReasons.push(`User feedback: ${parts.join(', ')}`);
  }

  const flowSet = new Set(nextFlow);
  const secSet = new Set(nextSecondary);

  const scoreBreakdowns: WidgetScoreBreakdown[] = WIDGET_REGISTRY.map((entry) => {
    const base = scoreById[entry.id];
    const tier: WidgetScoreBreakdown['tier'] = flowSet.has(entry.id)
      ? 'flow'
      : secSet.has(entry.id)
        ? 'secondary'
        : 'hidden';
    return { ...base, tier };
  }).sort((a, b) => {
    const tierRank = { flow: 0, secondary: 1, hidden: 2 };
    const tierDiff = tierRank[a.tier] - tierRank[b.tier];
    if (tierDiff !== 0) return tierDiff;
    return b.finalScore - a.finalScore;
  });

  return {
    ...spec,
    flow: nextFlow,
    secondary: nextSecondary,
    hidden: nextHidden,
    navigation: nextNavigation,
    reasons: nextReasons,
    scoreBreakdowns,
  };
}

export function buildLayoutSpecForIntent(
  intentId: string,
  confidence: number,
  reasons: string[],
  signals: ContextSignals,
  feedback?: FeedbackSnapshot,
): LayoutSpec | null {
  const clampedConfidence = Math.max(0, Math.min(1, Number(confidence.toFixed(2))));

  if (intentId === 'full_dashboard' || clampedConfidence < FALLBACK_CONFIDENCE_THRESHOLD) {
    const base = applyContextSignals(
      buildFullDashboardSpec(clampedConfidence, reasons),
      signals,
    );
    return applyFeedbackAndRanking(base, signals, new Set(), new Set(), feedback);
  }

  const definition = INTENT_DEFINITIONS.find((def) => def.intent === intentId);
  if (!definition) return null;

  const roleVariation = definition.roleVariations[signals.role];
  const partitioned = partitionWidgets(roleVariation.flow, roleVariation.secondary);

  const baseSpec: Omit<LayoutSpec, 'scoreBreakdowns'> = {
    intent: definition.intent,
    label: definition.label,
    confidence: clampedConfidence,
    urgency: roleVariation.urgency ?? definition.baseSpec.urgency,
    density: roleVariation.density ?? definition.baseSpec.density,
    flow: partitioned.flow,
    secondary: partitioned.secondary,
    hidden: partitioned.hidden,
    navigation: roleVariation.navigation,
    controls: roleVariation.controls,
    reasons: [...reasons, `Role adaptation: ${signals.role} workflow`],
  };

  const adapted = applyContextSignals(baseSpec, signals);
  return applyFeedbackAndRanking(
    adapted,
    signals,
    new Set(partitioned.flow),
    new Set(partitioned.secondary),
    feedback,
  );
}

export function detectIntent(
  text: string,
  signals: ContextSignals,
  feedback?: FeedbackSnapshot,
): LayoutSpec {
  const normalized = text.trim().toLowerCase().replace(/\s+/g, ' ');
  const scored = scoreIntents(normalized);

  if (scored.length === 0) {
    const fallbackReason = normalized
      ? 'No domain keywords matched; falling back to Full Dashboard'
      : 'Empty query; defaulting to Full Dashboard';
    return (
      buildLayoutSpecForIntent('full_dashboard', 0, [fallbackReason], signals, feedback) ??
      applyFeedbackAndRanking(
        applyContextSignals(buildFullDashboardSpec(0, [fallbackReason]), signals),
        signals,
        new Set(),
        new Set(),
        feedback,
      )
    );
  }

  const best = scored[0];
  const second = scored[1];

  let confidence = best.score;
  if (second && second.score > 0 && best.score - second.score < 0.15) {
    confidence = Math.max(0, Number((confidence - 0.08).toFixed(2)));
  }

  if (confidence < FALLBACK_CONFIDENCE_THRESHOLD) {
    return (
      buildLayoutSpecForIntent(
        'full_dashboard',
        confidence,
        [
          `Confidence ${confidence.toFixed(2)} below ${FALLBACK_CONFIDENCE_THRESHOLD.toFixed(2)} threshold; falling back to Full Dashboard`,
        ],
        signals,
        feedback,
      ) ??
      applyFeedbackAndRanking(
        applyContextSignals(buildFullDashboardSpec(confidence, []), signals),
        signals,
        new Set(),
        new Set(),
        feedback,
      )
    );
  }

  const reasons = best.matchedKeywords.map((kw) => `Matched '${kw}'`);
  return (
    buildLayoutSpecForIntent(
      best.definition.intent,
      confidence,
      reasons,
      signals,
      feedback,
    ) ??
    applyFeedbackAndRanking(
      applyContextSignals(buildFullDashboardSpec(0, []), signals),
      signals,
      new Set(),
      new Set(),
      feedback,
    )
  );
}
