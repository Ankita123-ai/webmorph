import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Columns2,
  Diff,
  FlaskConical,
  HelpCircle,
  Play,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';
import { getClickComparison } from '../../engine/intentMetadata';
import { detectIntent } from '../../engine/ruleEngine';
import { getWidgetById } from '../../registry/widgetRegistry';
import { useFeedbackStore } from '../../store/feedbackStore';
import { useMorphStore } from '../../store/morphStore';
import { BeforeAfterCompare } from '../BeforeAfterCompare';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';

type InsightSection =
  | 'all'
  | 'clicks'
  | 'diff'
  | 'why'
  | 'whynot'
  | 'eval'
  | 'compare';

const EVAL_DATASET: { query: string; expectedIntent: string }[] = [
  { query: 'investigate failed transactions', expectedIntent: 'investigate_failures' },
  { query: '5xx gateway outage on adyen', expectedIntent: 'investigate_failures' },
  { query: 'check error rate and timeouts', expectedIntent: 'investigate_failures' },
  { query: 'why are card declines spiking', expectedIntent: 'investigate_failures' },
  { query: 'fraud right now', expectedIntent: 'fraud_response' },
  { query: 'high risk velocity alerts and chargebacks', expectedIntent: 'fraud_response' },
  { query: 'card testing attack blocked', expectedIntent: 'fraud_response' },
  { query: 'check 3ds fraud score', expectedIntent: 'fraud_response' },
  { query: 'review revenue and top merchants', expectedIntent: 'review_revenue' },
  { query: 'check gross volume and approval rate', expectedIntent: 'review_revenue' },
  { query: 'payment mix and net revenue', expectedIntent: 'review_revenue' },
  { query: 'how is conversion rate trending', expectedIntent: 'review_revenue' },
  { query: 'process urgent refunds queue', expectedIntent: 'process_refunds' },
  { query: 'approve customer refund batch', expectedIntent: 'process_refunds' },
  { query: 'pending reversals SLA', expectedIntent: 'process_refunds' },
  { query: 'refund disputes queue', expectedIntent: 'process_refunds' },
  { query: 'check ACH settlement and liquidity float', expectedIntent: 'settlement_check' },
  { query: 'payout batches delayed on SEPA', expectedIntent: 'settlement_check' },
  { query: 'fx exposure and treasury reserves', expectedIntent: 'settlement_check' },
  { query: 'verify bank clearing cut-off', expectedIntent: 'settlement_check' },
  { query: 'executive summary', expectedIntent: 'executive_summary' },
  { query: 'board kpi overview', expectedIntent: 'executive_summary' },
  { query: 'leadership snapshot of health and revenue', expectedIntent: 'executive_summary' },
  { query: 'daily executive briefing', expectedIntent: 'executive_summary' },
];

export function InsightsPage() {
  const [sectionFilter, setSectionFilter] = useState<InsightSection>('all');
  const [whyNotQuery, setWhyNotQuery] = useState('');
  const [evalRunResults, setEvalRunResults] = useState<{
    accuracyPct: number;
    passed: number;
    total: number;
    byIntent: { intent: string; passed: number; total: number }[];
    failures: { query: string; expected: string; predicted: string }[];
  } | null>(null);

  const currentSpec = useMorphStore((s) => s.currentSpec);
  const history = useMorphStore((s) => s.history);
  const signals = useMorphStore((s) => s.signals);
  const inferenceSource = useMorphStore((s) => s.inferenceSource);
  const sessionClicksSaved = useMorphStore((s) => s.sessionClicksSaved);

  const feedbackSnapshot = useFeedbackStore((s) => ({
    adjustments: s.adjustments,
    pinned: s.pinned,
    counts: s.counts,
    layoutVotes: s.layoutVotes,
  }));

  const comparison = getClickComparison(currentSpec.intent);
  const confidencePct = Math.round(currentSpec.confidence * 100);
  const prevSpec = history.length > 0 ? history[history.length - 1] : null;

  const morphDiff = useMemo(() => {
    const prevVisible = new Set(
      prevSpec ? [...prevSpec.flow, ...prevSpec.secondary] : [],
    );
    const currVisible = new Set([...currentSpec.flow, ...currentSpec.secondary]);

    const shown = [...currVisible].filter((id) => !prevVisible.has(id));
    const hidden = [...prevVisible].filter((id) => !currVisible.has(id));
    const moved = currentSpec.flow.filter((id, idx) => {
      if (!prevSpec) return false;
      const oldIdx = prevSpec.flow.indexOf(id);
      return oldIdx !== -1 && oldIdx !== idx;
    });

    return {
      shown,
      hidden,
      moved,
      densityBefore: prevSpec?.density ?? 'compact',
      densityAfter: currentSpec.density,
      navChanged:
        !prevSpec ||
        prevSpec.navigation.join('|') !== currentSpec.navigation.join('|'),
      controlsChanged:
        !prevSpec ||
        prevSpec.controls.join('|') !== currentSpec.controls.join('|'),
    };
  }, [prevSpec, currentSpec]);

  const hiddenBreakdowns = useMemo(() => {
    const lowestShown = currentSpec.scoreBreakdowns
      .filter((b) => b.tier !== 'hidden')
      .reduce((min, b) => Math.min(min, b.finalScore), 1);

    const q = whyNotQuery.trim().toLowerCase();
    return currentSpec.scoreBreakdowns
      .filter((b) => b.tier === 'hidden')
      .filter((b) => {
        if (!q) return true;
        const title = (getWidgetById(b.widgetId)?.title ?? b.widgetId).toLowerCase();
        return title.includes(q) || b.widgetId.includes(q);
      })
      .map((b) => ({
        ...b,
        title: getWidgetById(b.widgetId)?.title ?? b.widgetId,
        gap: Number(Math.max(0.01, lowestShown - b.finalScore).toFixed(2)),
        cutoff: Number(lowestShown.toFixed(2)),
      }));
  }, [currentSpec.scoreBreakdowns, whyNotQuery]);

  const runEvaluation = () => {
    const byIntentMap: Record<string, { passed: number; total: number }> = {};
    const failures: { query: string; expected: string; predicted: string }[] = [];
    let passed = 0;

    for (const sample of EVAL_DATASET) {
      const pred = detectIntent(sample.query, signals, feedbackSnapshot);
      const bucket = byIntentMap[sample.expectedIntent] ?? { passed: 0, total: 0 };
      bucket.total += 1;
      if (pred.intent === sample.expectedIntent) {
        passed += 1;
        bucket.passed += 1;
      } else {
        failures.push({
          query: sample.query,
          expected: sample.expectedIntent,
          predicted: pred.intent,
        });
      }
      byIntentMap[sample.expectedIntent] = bucket;
    }

    setEvalRunResults({
      accuracyPct: Math.round((passed / EVAL_DATASET.length) * 100),
      passed,
      total: EVAL_DATASET.length,
      byIntent: Object.entries(byIntentMap).map(([intent, stats]) => ({
        intent,
        ...stats,
      })),
      failures,
    });
  };

  const show = (sec: InsightSection) => sectionFilter === 'all' || sectionFilter === sec;

  return (
    <div className="space-y-6 pb-10">
      {/* Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: 'all', label: 'All Insights' },
            { id: 'clicks', label: 'Clicks Saved' },
            { id: 'diff', label: 'Morph Diff' },
            { id: 'why', label: 'Why this layout' },
            { id: 'whynot', label: 'Why Not' },
            { id: 'eval', label: 'Evaluation' },
            { id: 'compare', label: 'Before / After' },
          ] as { id: InsightSection; label: string }[]
        ).map((tab) => {
          const active = sectionFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSectionFilter(tab.id)}
              className="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
              style={{
                borderColor: active ? 'var(--accent)' : 'var(--border)',
                backgroundColor: active
                  ? 'color-mix(in srgb, var(--accent) 16%, transparent)'
                  : 'var(--surface)',
                color: active ? 'var(--accent)' : 'var(--text)',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* 1. Clicks Saved */}
        {show('clicks') && (
          <section className="wm-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                <Zap className="h-4 w-4 text-[#1FA67A]" />
                Clicks Saved
              </h2>
              <Badge tone="emerald">{sessionClicksSaved} saved this session</Badge>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border)' }}>
                <p className="font-mono text-[10px] uppercase text-[var(--muted)]">
                  Static
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-[var(--text)] tabular-nums">
                  {comparison.staticClicks}
                </p>
              </div>
              <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border)' }}>
                <p className="font-mono text-[10px] uppercase text-[var(--muted)]">
                  WebMorph
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-[var(--accent)] tabular-nums">
                  {comparison.webmorphClicks}
                </p>
              </div>
              <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border)' }}>
                <p className="font-mono text-[10px] uppercase text-[var(--muted)]">
                  Faster
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#1FA67A] tabular-nums">
                  {comparison.pctFaster}%
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-[var(--muted)]">
              Current task <strong className="text-[var(--text)]">{currentSpec.label}</strong>{' '}
              reduces {comparison.staticClicks} manual steps down to {comparison.webmorphClicks}.
            </p>
          </section>
        )}

        {/* 2. Why this layout */}
        {show('why') && (
          <section className="wm-card p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                <HelpCircle className="h-4 w-4 text-[var(--accent)]" />
                Why this layout?
              </h2>
              <div className="flex items-center gap-1.5">
                <Badge tone={inferenceSource === 'ai' ? 'indigo' : 'neutral'}>
                  {inferenceSource === 'ai' ? 'AI' : 'Rules (offline)'}
                </Badge>
                <Badge tone="indigo">{confidencePct}% confidence</Badge>
              </div>
            </div>

            <div className="mt-3">
              <ProgressBar percent={confidencePct} tone="indigo" />
            </div>

            <ul className="mt-4 space-y-1.5 text-xs text-[var(--text)]">
              {currentSpec.reasons.map((reason) => (
                <li
                  key={reason}
                  className="rounded-lg border px-3 py-2"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
                >
                  {reason}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 3. Morph Diff */}
        {show('diff') && (
          <section className="wm-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                <Diff className="h-4 w-4 text-[var(--intent-settlement)]" />
                Morph Diff
              </h2>
              <span className="font-mono text-[11px] text-[var(--muted)]">
                {morphDiff.densityBefore} → {morphDiff.densityAfter}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-lg border p-2.5" style={{ borderColor: 'var(--border)' }}>
                <p className="font-mono text-[10px] text-[#1FA67A]">SHOWN</p>
                <p className="mt-1 font-mono text-lg font-bold text-[var(--text)]">
                  +{morphDiff.shown.length}
                </p>
              </div>
              <div className="rounded-lg border p-2.5" style={{ borderColor: 'var(--border)' }}>
                <p className="font-mono text-[10px] text-rose-400">HIDDEN</p>
                <p className="mt-1 font-mono text-lg font-bold text-[var(--text)]">
                  -{morphDiff.hidden.length}
                </p>
              </div>
              <div className="rounded-lg border p-2.5" style={{ borderColor: 'var(--border)' }}>
                <p className="font-mono text-[10px] text-[var(--accent)]">MOVED</p>
                <p className="mt-1 font-mono text-lg font-bold text-[var(--text)]">
                  {morphDiff.moved.length}
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-1.5 text-xs text-[var(--muted)]">
              <p>
                Navigation steps:{' '}
                <span className="text-[var(--text)]">
                  {morphDiff.navChanged ? 'Rebuilt for task' : 'Unchanged'}
                </span>
              </p>
              <p>
                Controls bar:{' '}
                <span className="text-[var(--text)]">
                  {morphDiff.controlsChanged ? 'Swapped contextual actions' : 'Unchanged'}
                </span>
              </p>
              {morphDiff.shown.length > 0 && (
                <p className="truncate">
                  Surfaced:{' '}
                  <span className="text-[var(--text)]">
                    {morphDiff.shown
                      .map((id) => getWidgetById(id)?.title ?? id)
                      .join(', ')}
                  </span>
                </p>
              )}
            </div>
          </section>
        )}

        {/* 4. Why Not? */}
        {show('whynot') && (
          <section className="wm-card p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                <Sparkles className="h-4 w-4 text-amber-400" />
                Why Not? ({currentSpec.hidden.length} hidden)
              </h2>
            </div>

            <div className="relative mt-3">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]" />
              <input
                type="text"
                value={whyNotQuery}
                onChange={(e) => setWhyNotQuery(e.target.value)}
                placeholder="Why isn't X shown?"
                aria-label="Search hidden widgets"
                className="w-full rounded-lg border bg-[var(--bg)] py-1.5 pl-8 pr-3 text-xs text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                style={{ borderColor: 'var(--border)' }}
              />
            </div>

            <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
              {hiddenBreakdowns.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">
                  No hidden widgets match that search.
                </p>
              ) : (
                hiddenBreakdowns.map((item) => (
                  <div
                    key={item.widgetId}
                    className="rounded-lg border px-3 py-2 text-xs"
                    style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--text)]">
                        {item.title}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">
                        {item.finalScore.toFixed(2)} (needs {item.cutoff.toFixed(2)})
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[10px] text-[var(--muted)]">
                      base {item.baseWeight.toFixed(2)} + intent {item.intentMatch.toFixed(2)} +
                      urgency {item.urgencyBoost.toFixed(2)} + feedback {item.userFeedback.toFixed(2)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </div>

      {/* 5. Evaluation Suite */}
      {show('eval') && (
        <section className="wm-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                <FlaskConical className="h-4 w-4 text-[var(--accent)]" />
                Rule Engine Evaluation ({EVAL_DATASET.length} labeled cases)
              </h2>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Tests natural-language paraphrases across all 6 operational intents.
              </p>
            </div>
            <button
              type="button"
              onClick={runEvaluation}
              className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Run evaluation
            </button>
          </div>

          {evalRunResults && (
            <div className="mt-4 space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="rounded-xl border px-4 py-2.5" style={{ borderColor: 'var(--border)' }}>
                  <p className="font-mono text-[10px] uppercase text-[var(--muted)]">
                    Intent Accuracy
                  </p>
                  <p className="font-mono text-2xl font-bold text-[#1FA67A] tabular-nums">
                    {evalRunResults.accuracyPct}% ({evalRunResults.passed}/{evalRunResults.total})
                  </p>
                </div>

                <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                  {evalRunResults.byIntent.map((row) => (
                    <div
                      key={row.intent}
                      className="rounded-lg border p-2 text-xs"
                      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
                    >
                      <p className="truncate font-mono text-[10px] text-[var(--muted)]">
                        {row.intent}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 font-mono font-semibold text-[var(--text)]">
                        <CheckCircle2 className="h-3 w-3 text-[#1FA67A]" />
                        {row.passed}/{row.total}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {evalRunResults.failures.length > 0 && (
                <div className="rounded-lg border p-3 text-xs" style={{ borderColor: 'var(--border)' }}>
                  <p className="font-mono text-[10px] uppercase text-amber-400">
                    Mismatches ({evalRunResults.failures.length})
                  </p>
                  <ul className="mt-1.5 space-y-1 text-[var(--muted)]">
                    {evalRunResults.failures.map((f) => (
                      <li key={f.query}>
                        &quot;{f.query}&quot; → got{' '}
                        <code className="text-[var(--text)]">{f.predicted}</code> (expected{' '}
                        <code className="text-[var(--text)]">{f.expected}</code>)
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 6. Before / After Compare */}
      {show('compare') && (
        <section className="wm-card overflow-hidden p-2">
          <div className="flex items-center gap-2 px-3 pt-2 text-xs font-semibold text-[var(--text)]">
            <Columns2 className="h-4 w-4 text-[var(--accent)]" />
            Before / After Compare
          </div>
          <BeforeAfterCompare />
        </section>
      )}
    </div>
  );
}
