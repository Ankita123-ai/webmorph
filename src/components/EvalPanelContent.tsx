import { useState } from 'react';
import { BarChart3, Play } from 'lucide-react';
import { EVAL_CASES } from '../engine/evalCases';
import { getClickComparison } from '../engine/intentMetadata';
import { detectIntent } from '../engine/ruleEngine';
import type { ContextSignals, LayoutDensity } from '../engine/types';
import { Badge } from './ui/Badge';

const EVAL_SIGNALS: ContextSignals = {
  device: 'desktop',
  urgency: 'medium',
  accessibility: 'none',
  role: 'ops-engineer',
  screenWidth: 1440,
  screenSpace: 'wide',
};

const DENSITY_WEIGHT: Record<LayoutDensity, number> = {
  compact: 1.0,
  focused: 1.4,
  expanded: 1.8,
};

const INTENT_ORDER = [
  'investigate_failures',
  'review_revenue',
  'fraud_response',
  'process_refunds',
  'settlement_check',
  'executive_summary',
] as const;

interface PerIntentEvalStat {
  intent: string;
  total: number;
  correct: number;
  accuracyPct: number;
  visibleCount: number;
  hiddenPct: number;
  clicksSaved: number;
  cognitiveLoad: number;
}

interface ConfusionCell {
  expected: string;
  predicted: string;
  count: number;
}

interface EvalReport {
  totalCases: number;
  correctCases: number;
  overallAccuracyPct: number;
  avgConfidencePct: number;
  avgLatencyMs: number;
  perIntent: PerIntentEvalStat[];
  confusion: ConfusionCell[];
}

function runEvaluationSuite(): EvalReport {
  let correctCases = 0;
  let totalConfidence = 0;
  let totalMs = 0;

  const perIntentTotals: Record<string, { total: number; correct: number }> = {};
  const confusionCounts: Record<string, number> = {};

  for (const intent of INTENT_ORDER) {
    perIntentTotals[intent] = { total: 0, correct: 0 };
  }

  for (const testCase of EVAL_CASES) {
    const start = performance.now();
    const spec = detectIntent(testCase.utterance, EVAL_SIGNALS);
    const elapsed = performance.now() - start;

    totalMs += elapsed;
    totalConfidence += spec.confidence;

    const bucket = perIntentTotals[testCase.expectedIntent];
    bucket.total += 1;
    if (spec.intent === testCase.expectedIntent) {
      correctCases += 1;
      bucket.correct += 1;
    }

    const pairKey = `${testCase.expectedIntent}::${spec.intent}`;
    confusionCounts[pairKey] = (confusionCounts[pairKey] ?? 0) + 1;
  }

  const perIntent: PerIntentEvalStat[] = INTENT_ORDER.map((intent) => {
    const sample = EVAL_CASES.find((c) => c.expectedIntent === intent);
    const spec = detectIntent(sample?.utterance ?? intent, EVAL_SIGNALS);
    const visibleCount = spec.flow.length + spec.secondary.length;
    const hiddenPct = Math.round(((20 - visibleCount) / 20) * 100);
    const clicksSaved = getClickComparison(intent).clicksSaved;
    const cognitiveLoad = Number(
      (visibleCount * DENSITY_WEIGHT[spec.density]).toFixed(1),
    );
    const stats = perIntentTotals[intent];
    const accuracyPct =
      stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;

    return {
      intent,
      total: stats.total,
      correct: stats.correct,
      accuracyPct,
      visibleCount,
      hiddenPct,
      clicksSaved,
      cognitiveLoad,
    };
  });

  const confusion: ConfusionCell[] = Object.entries(confusionCounts).map(
    ([key, count]) => {
      const [expected, predicted] = key.split('::');
      return { expected, predicted, count };
    },
  );

  return {
    totalCases: EVAL_CASES.length,
    correctCases,
    overallAccuracyPct: Math.round((correctCases / EVAL_CASES.length) * 100),
    avgConfidencePct: Math.round((totalConfidence / EVAL_CASES.length) * 100),
    avgLatencyMs: Number((totalMs / EVAL_CASES.length).toFixed(3)),
    perIntent,
    confusion,
  };
}

export function EvalPanelContent() {
  const [report, setReport] = useState<EvalReport | null>(null);

  return (
    <div className="space-y-3">
      <div className="wm-card space-y-2 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text)]">
            <BarChart3 className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
            Rule Engine Evaluation
          </span>
          <Badge tone="neutral">{EVAL_CASES.length} cases</Badge>
        </div>
        <p className="text-[11px] text-[var(--muted)]">
          Runs {EVAL_CASES.length} labeled utterances (direct, paraphrases, and
          ambiguous prompts) from <code className="font-mono">src/engine/evalCases.ts</code>.
        </p>
        <button
          type="button"
          onClick={() => setReport(runEvaluationSuite())}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <Play className="h-3.5 w-3.5" />
          Run evaluation
        </button>
      </div>

      {report && (
        <>
          {/* Summary Metrics */}
          <div className="grid grid-cols-3 gap-2">
            <div className="wm-card p-2.5 text-center">
              <div className="text-[10px] text-[var(--muted)]">Accuracy</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-[#10B981] tabular-nums">
                {report.overallAccuracyPct}%
              </div>
              <div className="font-mono text-[9px] text-[var(--muted)]">
                {report.correctCases}/{report.totalCases}
              </div>
            </div>

            <div className="wm-card p-2.5 text-center">
              <div className="text-[10px] text-[var(--muted)]">Avg Conf</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-[var(--text)] tabular-nums">
                {report.avgConfidencePct}%
              </div>
            </div>

            <div className="wm-card p-2.5 text-center">
              <div className="text-[10px] text-[var(--muted)]">Avg Latency</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-[var(--text)] tabular-nums">
                {report.avgLatencyMs}ms
              </div>
            </div>
          </div>

          {/* Per-Intent Accuracy & Layout Metrics */}
          <div className="wm-card space-y-2 p-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              Per-Intent Accuracy &amp; Layout Metrics
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[10px]">
                <thead>
                  <tr
                    className="border-b text-[9px] uppercase text-[var(--muted)]"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <th className="pb-1 font-medium">Intent</th>
                    <th className="pb-1 text-right font-medium">Acc</th>
                    <th className="pb-1 text-right font-medium">Visible</th>
                    <th className="pb-1 text-right font-medium">Saved</th>
                    <th className="pb-1 text-right font-medium">Load</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04] font-mono tabular-nums">
                  {report.perIntent.map((row) => (
                    <tr key={row.intent}>
                      <td className="py-1 pr-2 font-sans text-[11px] font-medium text-[var(--text)]">
                        {row.intent.replace('_', ' ')}
                      </td>
                      <td className="py-1 text-right text-[#10B981]">
                        {row.accuracyPct}%
                      </td>
                      <td className="py-1 text-right text-[var(--muted)]">
                        {row.visibleCount}/20 ({row.hiddenPct}% hid)
                      </td>
                      <td className="py-1 text-right text-[var(--text)]">
                        {row.clicksSaved}c
                      </td>
                      <td className="py-1 text-right text-[var(--text)]">
                        {row.cognitiveLoad}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Confusion Table */}
          <div className="wm-card space-y-2 p-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              Confusion Table
            </div>
            <div className="max-h-40 overflow-y-auto">
              <table className="w-full text-left text-[10px]">
                <thead>
                  <tr
                    className="border-b text-[9px] uppercase text-[var(--muted)]"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <th className="pb-1 font-medium">Expected</th>
                    <th className="pb-1 font-medium">Predicted</th>
                    <th className="pb-1 text-right font-medium">Count</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04] font-mono tabular-nums">
                  {report.confusion.map((cell) => {
                    const match = cell.expected === cell.predicted;
                    return (
                      <tr key={`${cell.expected}-${cell.predicted}`}>
                        <td className="py-1 pr-2 text-[var(--text)]">{cell.expected}</td>
                        <td
                          className={`py-1 pr-2 ${
                            match ? 'text-[#10B981]' : 'text-rose-400'
                          }`}
                        >
                          {cell.predicted}
                        </td>
                        <td className="py-1 text-right text-[var(--text)]">
                          {cell.count}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
