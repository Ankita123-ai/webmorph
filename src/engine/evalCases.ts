export interface EvalTestCase {
  id: string;
  utterance: string;
  expectedIntent:
    | 'investigate_failures'
    | 'review_revenue'
    | 'fraud_response'
    | 'process_refunds'
    | 'settlement_check'
    | 'executive_summary';
  difficulty: 'direct' | 'paraphrase' | 'ambiguous';
}

export const EVAL_CASES: EvalTestCase[] = [
  // investigate_failures (5)
  {
    id: 'eval-fail-1',
    utterance: 'Investigate failed transactions',
    expectedIntent: 'investigate_failures',
    difficulty: 'direct',
  },
  {
    id: 'eval-fail-2',
    utterance: 'Why are 5xx gateway errors spiking right now?',
    expectedIntent: 'investigate_failures',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-fail-3',
    utterance: 'Check recent 502 timeouts and root cause',
    expectedIntent: 'investigate_failures',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-fail-4',
    utterance: 'Payments are broken, debug the outage',
    expectedIntent: 'investigate_failures',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-fail-5',
    utterance: 'Look into high merchant declines and failures',
    expectedIntent: 'investigate_failures',
    difficulty: 'ambiguous',
  },

  // review_revenue (5)
  {
    id: 'eval-rev-1',
    utterance: 'Review revenue and top merchants',
    expectedIntent: 'review_revenue',
    difficulty: 'direct',
  },
  {
    id: 'eval-rev-2',
    utterance: 'How is gross volume and net revenue trending today?',
    expectedIntent: 'review_revenue',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-rev-3',
    utterance: 'Check card conversion and approval rate across payment mix',
    expectedIntent: 'review_revenue',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-rev-4',
    utterance: 'Compare GMV growth and take rate margin',
    expectedIntent: 'review_revenue',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-rev-5',
    utterance: 'Show sales and auth rate by top merchants',
    expectedIntent: 'review_revenue',
    difficulty: 'ambiguous',
  },

  // fraud_response (5)
  {
    id: 'eval-frd-1',
    utterance: 'Fraud right now',
    expectedIntent: 'fraud_response',
    difficulty: 'direct',
  },
  {
    id: 'eval-frd-2',
    utterance: 'Respond to card testing velocity attack',
    expectedIntent: 'fraud_response',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-frd-3',
    utterance: 'Inspect high risk score alerts and BIN mismatch blocks',
    expectedIntent: 'fraud_response',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-frd-4',
    utterance: 'Check suspicious transactions, 3ds, and active disputes',
    expectedIntent: 'fraud_response',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-frd-5',
    utterance: 'Handle chargebacks and risk exposure',
    expectedIntent: 'fraud_response',
    difficulty: 'ambiguous',
  },

  // process_refunds (5)
  {
    id: 'eval-ref-1',
    utterance: 'Process urgent refunds queue',
    expectedIntent: 'process_refunds',
    difficulty: 'direct',
  },
  {
    id: 'eval-ref-2',
    utterance: 'Approve auto-eligible customer credit reversals',
    expectedIntent: 'process_refunds',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-ref-3',
    utterance: 'Check duplicate capture refund SLA queue',
    expectedIntent: 'process_refunds',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-ref-4',
    utterance: 'Issue return credit for cancelled orders',
    expectedIntent: 'process_refunds',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-ref-5',
    utterance: 'Pending reversals and refund backlog',
    expectedIntent: 'process_refunds',
    difficulty: 'ambiguous',
  },

  // settlement_check (5)
  {
    id: 'eval-stl-1',
    utterance: 'Check ACH settlement and liquidity float',
    expectedIntent: 'settlement_check',
    difficulty: 'direct',
  },
  {
    id: 'eval-stl-2',
    utterance: 'Verify FedNow and SEPA payout batches',
    expectedIntent: 'settlement_check',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-stl-3',
    utterance: 'Are Faster Payments payouts delayed in treasury?',
    expectedIntent: 'settlement_check',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-stl-4',
    utterance: 'Inspect rolling reserves and multi-currency FX exposure',
    expectedIntent: 'settlement_check',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-stl-5',
    utterance: 'Check payout batch status and currency float',
    expectedIntent: 'settlement_check',
    difficulty: 'ambiguous',
  },

  // executive_summary (5)
  {
    id: 'eval-exec-1',
    utterance: 'Executive summary',
    expectedIntent: 'executive_summary',
    difficulty: 'direct',
  },
  {
    id: 'eval-exec-2',
    utterance: 'Give me the daily report and morning check overview',
    expectedIntent: 'executive_summary',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-exec-3',
    utterance: 'Board briefing snapshot of overall KPI health',
    expectedIntent: 'executive_summary',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-exec-4',
    utterance: 'High level health check summary',
    expectedIntent: 'executive_summary',
    difficulty: 'paraphrase',
  },
  {
    id: 'eval-exec-5',
    utterance: 'Overall KPI briefing for leadership',
    expectedIntent: 'executive_summary',
    difficulty: 'ambiguous',
  },
];
