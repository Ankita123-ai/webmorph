import { WIDGET_REGISTRY } from '../registry/widgetRegistry';
import type { FeedbackSnapshot } from '../store/feedbackStore';
import { INTENT_DEFINITIONS } from './intents';
import { buildLayoutSpecForIntent } from './ruleEngine';
import type { ContextSignals, LayoutSpec } from './types';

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

export interface CompoundMatchInfo {
  primaryIntent: string;
  secondaryIntent: string;
  primaryLabel: string;
  secondaryLabel: string;
  blendedSpec: LayoutSpec;
}

export function detectCompoundBlend(
  text: string,
  signals: ContextSignals,
  feedback?: FeedbackSnapshot,
): CompoundMatchInfo | null {
  const normalized = text.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!normalized) return null;

  const scored = INTENT_DEFINITIONS.map((def) => {
    const matched: string[] = [];
    const sorted = [...def.keywords].sort((a, b) => b.length - a.length);
    for (const kw of sorted) {
      if (matchesKeyword(normalized, kw)) {
        const covered = matched.some((m) => m.includes(kw) && m !== kw);
        if (!covered) matched.push(kw);
      }
    }
    let score = 0;
    matched.forEach((kw, idx) => {
      const isPhrase = kw.includes(' ');
      score += idx === 0 ? (isPhrase ? 0.58 : 0.42) : isPhrase ? 0.22 : 0.16;
    });
    return {
      def,
      score: Math.min(0.98, Number(score.toFixed(2))),
      matched,
    };
  })
    .filter((item) => item.score >= 0.3)
    .sort((a, b) => b.score - a.score);

  if (scored.length < 2) return null;

  const first = scored[0];
  const second = scored[1];
  if (first.score - second.score > 0.25) return null;

  const primarySpec = buildLayoutSpecForIntent(
    first.def.intent,
    first.score,
    first.matched.map((k) => `Matched '${k}'`),
    signals,
    feedback,
  );
  const secondarySpec = buildLayoutSpecForIntent(
    second.def.intent,
    second.score,
    second.matched.map((k) => `Matched '${k}'`),
    signals,
    feedback,
  );

  if (!primarySpec || !secondarySpec) return null;

  const mergedFlow: string[] = [];
  const mergedNav: string[] = [];

  const pushUniqueFlow = (id: string, navLabel: string) => {
    if (!mergedFlow.includes(id)) {
      mergedFlow.push(id);
      mergedNav.push(navLabel);
    }
  };

  primarySpec.flow.slice(0, 3).forEach((id, idx) => {
    pushUniqueFlow(id, primarySpec.navigation[idx] ?? id);
  });
  secondarySpec.flow.slice(0, 3).forEach((id, idx) => {
    pushUniqueFlow(id, secondarySpec.navigation[idx] ?? id);
  });

  const flowSet = new Set(mergedFlow);
  const mergedSecondary = Array.from(
    new Set([...primarySpec.secondary, ...secondarySpec.secondary]),
  ).filter((id) => !flowSet.has(id));

  const visibleSet = new Set([...mergedFlow, ...mergedSecondary]);
  const mergedHidden = WIDGET_REGISTRY.map((w) => w.id).filter(
    (id) => !visibleSet.has(id),
  );

  const mergedControls = Array.from(
    new Set([...primarySpec.controls.slice(0, 2), ...secondarySpec.controls.slice(0, 2)]),
  );

  const blendedUrgency =
    primarySpec.urgency === 'high' || secondarySpec.urgency === 'high'
      ? 'high'
      : primarySpec.urgency === 'medium' || secondarySpec.urgency === 'medium'
        ? 'medium'
        : 'low';

  const blendedConfidence = Number(
    Math.min(0.95, (first.score + second.score) / 2 + 0.08).toFixed(2),
  );

  const scoreById = new Map(
    primarySpec.scoreBreakdowns.map((b) => [b.widgetId, b]),
  );

  const blendedSpec: LayoutSpec = {
    intent: `${first.def.intent}+${second.def.intent}`,
    label: `${first.def.label} + ${second.def.label}`,
    confidence: blendedConfidence,
    urgency: blendedUrgency,
    density: primarySpec.density,
    flow: mergedFlow,
    secondary: mergedSecondary,
    hidden: mergedHidden,
    navigation: mergedNav,
    controls: mergedControls,
    reasons: [
      `Compound intent blend: '${first.def.intent}' (${first.score.toFixed(2)}) + '${second.def.intent}' (${second.score.toFixed(2)})`,
      ...first.matched.map((k) => `Primary matched '${k}'`),
      ...second.matched.map((k) => `Secondary matched '${k}'`),
    ],
    scoreBreakdowns: WIDGET_REGISTRY.map((entry) => {
      const base = scoreById.get(entry.id);
      const tier = flowSet.has(entry.id)
        ? 'flow'
        : mergedSecondary.includes(entry.id)
          ? 'secondary'
          : 'hidden';
      return {
        widgetId: entry.id,
        baseWeight: entry.baseWeight,
        intentMatch: tier === 'flow' ? 0.5 : tier === 'secondary' ? 0.25 : 0,
        urgencyBoost: base?.urgencyBoost ?? 0,
        userFeedback: base?.userFeedback ?? 0,
        finalScore: base?.finalScore ?? entry.baseWeight,
        pinned: base?.pinned ?? false,
        tier,
      };
    }),
  };

  return {
    primaryIntent: first.def.intent,
    secondaryIntent: second.def.intent,
    primaryLabel: first.def.label,
    secondaryLabel: second.def.label,
    blendedSpec,
  };
}
