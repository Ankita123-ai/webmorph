export interface ClickPathComparison {
  intent: string;
  staticSteps: string[];
  webmorphSteps: string[];
}

export const INTENT_ACCENT_MAP: Record<string, string> = {
  investigate_failures: '#F43F5E', // danger
  fraud_response: '#F59E0B', // warning
  review_revenue: '#10B981', // success
  process_refunds: '#6366F1', // accent
  settlement_check: '#06B6D4', // cyan
  executive_summary: '#818CF8', // indigo
  full_dashboard: '#6366F1', // default accent
};

export function getIntentAccent(intent: string): string {
  return INTENT_ACCENT_MAP[intent] ?? '#6366F1';
}

export interface NextIntentSuggestion {
  label: string;
  query: string;
  reason: string;
}

export const CLICK_COMPARISONS: Record<string, ClickPathComparison> = {
  investigate_failures: {
    intent: 'investigate_failures',
    staticSteps: [
      'Open Operations navigation menu',
      'Scroll to Reliability section',
      'Open Failed Transactions table',
      'Filter status = declined or 502',
      'Sort by most recent timestamp',
      'Navigate back to Reliability menu',
      'Open API & Gateway Error Rate chart',
      'Toggle 5xx series and SLA threshold',
      'Switch time range to last 4 hours',
      'Open Webhook Delivery Health widget',
      'Filter degraded endpoints',
      'Open Smart Acquirer Routing widget',
      'Check Worldpay UK failover split',
      'Trigger traffic shift action',
    ],
    webmorphSteps: [
      'Type "investigate failed transactions"',
      'Inspect Step 2 Root Cause',
      'Click "Shift Acquirer Traffic"',
    ],
  },
  review_revenue: {
    intent: 'review_revenue',
    staticSteps: [
      'Open Executive navigation menu',
      'Open Revenue & Gross Volume chart',
      'Switch series to Net Fee Rev',
      'Navigate to Authorization Funnel',
      'Inspect 3DS drop-off stage',
      'Open Top Merchants table',
      'Sort by 24h volume descending',
      'Open Payment Method Mix widget',
      'Compare Apple Pay vs Card auth rates',
      'Open Export menu',
      'Select 24h CSV format',
      'Confirm download',
    ],
    webmorphSteps: [
      'Type "review revenue"',
      'Click "Export 24h CSV"',
    ],
  },
  fraud_response: {
    intent: 'fraud_response',
    staticSteps: [
      'Open Risk & Compliance menu',
      'Open Fraud & Velocity Alerts queue',
      'Filter risk score >= 80',
      'Sort by newest alert',
      'Open 3DS 2.0 Challenge Flow',
      'Compare frictionless vs SMS OTP pass rate',
      'Open Chargebacks & Representment',
      'Filter evidence due < 5 days',
      'Open Top Decline Codes',
      'Filter Risk category declines',
      'Open Rules Engine modal',
      'Tighten velocity threshold',
      'Save & deploy rule',
    ],
    webmorphSteps: [
      'Type "fraud right now"',
      'Click "Tighten Velocity Rule"',
    ],
  },
  process_refunds: {
    intent: 'process_refunds',
    staticSteps: [
      'Open Settlement & Ops menu',
      'Open Refunds & Reversals Queue',
      'Filter priority = urgent SLA',
      'Cross-check Failed Transactions table',
      'Search matching merchant tx ID',
      'Open Chargebacks & Representment',
      'Verify no duplicate active dispute',
      'Open Settlement & Payout Rails',
      'Check SEPA / Visa Direct cut-off',
      'Return to Refunds Queue',
      'Select auto-eligible items',
      'Click Batch Approve',
    ],
    webmorphSteps: [
      'Type "process refunds"',
      'Click "Approve Auto-Eligible"',
    ],
  },
  settlement_check: {
    intent: 'settlement_check',
    staticSteps: [
      'Open Treasury & Settlement menu',
      'Open Settlement & Payout Rails',
      'Filter delayed & in-flight batches',
      'Open Reserves & Float Liquidity',
      'Check next payout coverage ratio',
      'Open Multi-Currency & FX',
      'Inspect GBP/EUR spread bps',
      'Open Active Ops Incidents',
      'Check UK Faster Payments advisory',
      'Open Payout Actions menu',
      'Confirm FedNow rail switch',
    ],
    webmorphSteps: [
      'Type "check settlement"',
      'Click "Reconcile Cut-off"',
    ],
  },
  executive_summary: {
    intent: 'executive_summary',
    staticSteps: [
      'Open Revenue & Gross Volume',
      'Note 24h gross & net fee revenue',
      'Open Authorization Funnel',
      'Note overall capture rate',
      'Open Top Merchants',
      'Check enterprise account deltas',
      'Open Active Ops Incidents',
      'Review SEV-2 mitigation status',
      'Open Reserves & Float Liquidity',
      'Verify coverage ratio',
      'Open Export menu',
      'Generate Executive PDF',
    ],
    webmorphSteps: [
      'Type "executive summary"',
      'Click "Download Executive PDF"',
    ],
  },
};

export const NEXT_INTENT_SUGGESTIONS: Record<string, NextIntentSuggestion[]> = {
  investigate_failures: [
    {
      label: 'Process refunds',
      query: 'Process urgent refunds queue',
      reason: 'Compensate impacted customers',
    },
    {
      label: 'Check settlement',
      query: 'Check ACH settlement and liquidity float',
      reason: 'Verify delayed payout batches',
    },
    {
      label: 'Executive summary',
      query: 'Give me an executive summary',
      reason: 'Assess overall SLA & revenue impact',
    },
  ],
  fraud_response: [
    {
      label: 'Investigate failures',
      query: 'Investigate failed transactions and 5xx errors',
      reason: 'Check risk-blocked declines',
    },
    {
      label: 'Process refunds',
      query: 'Process urgent refunds queue',
      reason: 'Reverse confirmed fraudulent charges',
    },
    {
      label: 'Executive summary',
      query: 'Give me an executive summary',
      reason: 'Report exposure & chargeback ratio',
    },
  ],
  process_refunds: [
    {
      label: 'Check settlement',
      query: 'Check ACH settlement and liquidity float',
      reason: 'Confirm float covers payout batch',
    },
    {
      label: 'Review revenue',
      query: 'Review revenue and top merchants',
      reason: 'Track net fee impact',
    },
    {
      label: 'Fraud alerts',
      query: 'Fraud right now',
      reason: 'Check duplicate/dispute overlap',
    },
  ],
  settlement_check: [
    {
      label: 'Review revenue',
      query: 'Review revenue and top merchants',
      reason: 'Reconcile settled vs gross volume',
    },
    {
      label: 'Process refunds',
      query: 'Process urgent refunds queue',
      reason: 'Clear urgent payout reversals',
    },
    {
      label: 'Executive summary',
      query: 'Give me an executive summary',
      reason: 'Share daily treasury snapshot',
    },
  ],
  review_revenue: [
    {
      label: 'Executive summary',
      query: 'Give me an executive summary',
      reason: 'Roll up KPIs for leadership',
    },
    {
      label: 'Check settlement',
      query: 'Check ACH settlement and liquidity float',
      reason: 'Verify cash clearing schedule',
    },
    {
      label: 'Fraud right now',
      query: 'Fraud right now',
      reason: 'Check risk vs auth rate trade-off',
    },
  ],
  executive_summary: [
    {
      label: 'Investigate failures',
      query: 'Investigate failed transactions and 5xx errors',
      reason: 'Drill into active SEV-2 declines',
    },
    {
      label: 'Fraud right now',
      query: 'Fraud right now',
      reason: 'Inspect high-risk velocity alerts',
    },
    {
      label: 'Review revenue',
      query: 'Review revenue and top merchants',
      reason: 'Explore merchant & rail growth',
    },
  ],
};

export function getClickComparison(intent: string): {
  staticSteps: string[];
  webmorphSteps: string[];
  staticClicks: number;
  webmorphClicks: number;
  clicksSaved: number;
  pctFaster: number;
} {
  const entry = CLICK_COMPARISONS[intent];
  if (!entry) {
    return {
      staticSteps: ['Browse 20-widget grid manually'],
      webmorphSteps: ['Viewing full baseline grid'],
      staticClicks: 1,
      webmorphClicks: 1,
      clicksSaved: 0,
      pctFaster: 0,
    };
  }
  const staticClicks = entry.staticSteps.length;
  const webmorphClicks = entry.webmorphSteps.length;
  const clicksSaved = Math.max(0, staticClicks - webmorphClicks);
  const pctFaster =
    staticClicks > 0 ? Math.round((clicksSaved / staticClicks) * 100) : 0;

  return {
    staticSteps: entry.staticSteps,
    webmorphSteps: entry.webmorphSteps,
    staticClicks,
    webmorphClicks,
    clicksSaved,
    pctFaster,
  };
}
