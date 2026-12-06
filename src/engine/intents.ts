import { WIDGET_REGISTRY } from '../registry/widgetRegistry';
import type { LayoutDensity, LayoutSpec, UrgencyLevel, UserRole } from './types';

export interface RoleVariation {
  density?: LayoutDensity;
  urgency?: UrgencyLevel;
  flow: string[];
  secondary: string[];
  navigation: string[];
  controls: string[];
}

export interface IntentDefinition {
  intent: string;
  label: string;
  keywords: string[];
  baseSpec: Omit<
    LayoutSpec,
    'intent' | 'label' | 'confidence' | 'reasons' | 'hidden' | 'scoreBreakdowns'
  >;
  roleVariations: Record<UserRole, RoleVariation>;
}

const ALL_WIDGET_IDS = WIDGET_REGISTRY.map((entry) => entry.id);

export function partitionWidgets(
  flow: string[],
  preferredSecondary: string[],
): { flow: string[]; secondary: string[]; hidden: string[] } {
  const validFlow = flow.filter((id, idx) => ALL_WIDGET_IDS.includes(id) && flow.indexOf(id) === idx);
  const flowSet = new Set(validFlow);

  const validSecondary = preferredSecondary.filter(
    (id, idx) =>
      ALL_WIDGET_IDS.includes(id) &&
      !flowSet.has(id) &&
      preferredSecondary.indexOf(id) === idx,
  );
  const visibleSet = new Set([...validFlow, ...validSecondary]);

  const hidden = ALL_WIDGET_IDS.filter((id) => !visibleSet.has(id));

  return {
    flow: validFlow,
    secondary: validSecondary,
    hidden,
  };
}

export const INTENT_DEFINITIONS: IntentDefinition[] = [
  {
    intent: 'investigate_failures',
    label: 'Investigate Payment Failures',
    keywords: [
      'failed transactions',
      'failed payments',
      'failure',
      'failures',
      'failed',
      '5xx',
      '502',
      'error rate',
      'errors',
      'timeout',
      'declines',
      'decline',
      'root cause',
      'broken',
      'outage',
      'gateway error',
      'debug',
      // Hindi & Kannada
      'विफल लेनदेन',
      'असफल भुगतान',
      'त्रुटि',
      'ವಿಫಲ ವಹಿವಾಟು',
      'ಪಾವತಿ ವಿಫಲ',
      'ದೋಷ',
    ],
    baseSpec: {
      urgency: 'high',
      density: 'focused',
      flow: ['failed-transactions', 'error-rate-chart', 'webhook-delivery', 'acquirer-routing'],
      secondary: ['decline-reasons', 'gateway-latency', 'sla-incidents'],
      navigation: ['Failed Transactions', 'Root Cause', 'Related Events', 'Resolution'],
      controls: ['Retry Eligible Batch', 'Shift Acquirer Traffic', 'Open SEV Incident'],
    },
    roleVariations: {
      'ops-engineer': {
        density: 'focused',
        flow: ['failed-transactions', 'error-rate-chart', 'webhook-delivery', 'acquirer-routing'],
        secondary: ['decline-reasons', 'gateway-latency', 'sla-incidents'],
        navigation: ['Failed Transactions', 'Root Cause', 'Related Events', 'Resolution'],
        controls: ['Retry Eligible Batch', 'Shift Acquirer Traffic', 'Open SEV Incident'],
      },
      'support-agent': {
        density: 'focused',
        flow: ['failed-transactions', 'decline-reasons', 'webhook-delivery', 'retry-recovery'],
        secondary: ['refunds-queue', 'three-ds-challenge', 'sla-incidents'],
        navigation: ['Failed Transactions', 'Root Cause', 'Related Events', 'Resolution'],
        controls: ['Trigger Smart Retry', 'Notify Affected Merchant', 'Escalate to On-Call'],
      },
      executive: {
        density: 'compact',
        flow: ['failed-transactions', 'sla-incidents', 'top-merchants', 'acquirer-routing'],
        secondary: ['error-rate-chart', 'revenue-trend', 'auth-approval-rate'],
        navigation: ['Failed Transactions', 'Root Cause', 'Related Events', 'Resolution'],
        controls: ['View Revenue Impact', 'Approve Failover Plan', 'Send Customer Advisory'],
      },
    },
  },
  {
    intent: 'review_revenue',
    label: 'Revenue & Conversion Review',
    keywords: [
      'revenue',
      'gross volume',
      'volume',
      'gmv',
      'net revenue',
      'take rate',
      'margin',
      'growth',
      'sales',
      'conversion',
      'approval rate',
      'auth rate',
      'merchants',
      'payment mix',
      // Hindi & Kannada
      'राजस्व',
      'आय',
      'व्यापार',
      'ಆದಾಯ',
      'ವ್ಯಾಪಾರ',
    ],
    baseSpec: {
      urgency: 'low',
      density: 'expanded',
      flow: ['revenue-trend', 'auth-approval-rate', 'top-merchants', 'payment-methods-mix'],
      secondary: ['retry-recovery', 'currency-fx-exposure', 'settlement-status'],
      navigation: ['Volume Trend', 'Auth Funnel', 'Merchant Mix', 'Rail Share'],
      controls: ['Export 24h CSV', 'Compare vs Prior Week', 'Filter Enterprise Tier'],
    },
    roleVariations: {
      executive: {
        density: 'expanded',
        flow: ['revenue-trend', 'top-merchants', 'auth-approval-rate', 'currency-fx-exposure'],
        secondary: ['payment-methods-mix', 'reserve-liquidity', 'settlement-status'],
        navigation: ['Revenue Trend', 'Top Accounts', 'Approval Funnel', 'FX & Geography'],
        controls: ['Export Board Snapshot', 'Toggle Net Fee Margin', 'Compare QoQ'],
      },
      'ops-engineer': {
        density: 'focused',
        flow: ['revenue-trend', 'auth-approval-rate', 'retry-recovery', 'payment-methods-mix'],
        secondary: ['acquirer-routing', 'gateway-latency', 'top-merchants'],
        navigation: ['Throughput', 'Auth Funnel', 'Retry Lift', 'Rail Mix'],
        controls: ['Inspect Auth Drop-off', 'Tune Retry Cadence', 'Check Rail Health'],
      },
      'support-agent': {
        density: 'compact',
        flow: ['top-merchants', 'revenue-trend', 'auth-approval-rate', 'retry-recovery'],
        secondary: ['payment-methods-mix', 'decline-reasons'],
        navigation: ['Merchant Volume', 'Daily Trend', 'Approval Rate', 'Recovered Tx'],
        controls: ['Lookup Merchant Account', 'Share Volume Report', 'Check Auth Health'],
      },
    },
  },
  {
    intent: 'fraud_response',
    label: 'Fraud & Risk Response',
    keywords: [
      'fraud',
      'fraud alerts',
      'velocity',
      'card testing',
      'suspicious',
      'attack',
      'risk',
      'risk score',
      '3ds',
      'chargeback',
      'chargebacks',
      'dispute',
      'disputes',
      'bin mismatch',
      'block',
      // Hindi & Kannada
      'धोखाधड़ी',
      'जालसाजी',
      'संदिग्ध',
      'ವಂಚನೆ',
      'ಮೋಸ',
      'ಅಪಾಯ',
    ],
    baseSpec: {
      urgency: 'high',
      density: 'focused',
      flow: ['fraud-alerts', 'three-ds-challenge', 'chargebacks-disputes', 'decline-reasons'],
      secondary: ['kyc-underwriting', 'failed-transactions', 'top-merchants'],
      navigation: ['Active Alerts', '3DS Friction', 'Dispute Exposure', 'Risk Declines'],
      controls: ['Tighten Velocity Rule', 'Enforce 3DS Step-Up', 'Freeze High-Risk BIN'],
    },
    roleVariations: {
      'ops-engineer': {
        density: 'focused',
        flow: ['fraud-alerts', 'three-ds-challenge', 'decline-reasons', 'chargebacks-disputes'],
        secondary: ['webhook-delivery', 'failed-transactions', 'kyc-underwriting'],
        navigation: ['Velocity Queue', '3DS Challenge', 'Risk Rules', 'Chargeback Feed'],
        controls: ['Deploy Velocity Rule', 'Enforce 3DS Step-Up', 'Block ASN Cluster'],
      },
      'support-agent': {
        density: 'focused',
        flow: ['fraud-alerts', 'chargebacks-disputes', 'three-ds-challenge', 'kyc-underwriting'],
        secondary: ['refunds-queue', 'top-merchants'],
        navigation: ['Flagged Orders', 'Representment', '3DS Status', 'Merchant KYC'],
        controls: ['Release False Positive', 'Submit Dispute Evidence', 'Request KYC Docs'],
      },
      executive: {
        density: 'compact',
        flow: ['fraud-alerts', 'chargebacks-disputes', 'reserve-liquidity', 'top-merchants'],
        secondary: ['three-ds-challenge', 'kyc-underwriting'],
        navigation: ['Fraud Exposure', 'Chargeback Ratio', 'Reserve Buffer', 'Affected Accounts'],
        controls: ['Review Loss Rate', 'Approve Reserve Hold', 'Escalate Compliance'],
      },
    },
  },
  {
    intent: 'process_refunds',
    label: 'Refunds & Reversals Workflow',
    keywords: [
      'refund',
      'refunds',
      'refunds queue',
      'reversal',
      'reversals',
      'return',
      'credit',
      'duplicate capture',
      'sla refund',
      'auto-eligible',
      'customer credit',
      // Hindi & Kannada
      'रिफंड',
      'धनवापसी',
      'वापसी',
      'ಮರುಪಾವತಿ',
      'ರಿಫಂಡ್',
    ],
    baseSpec: {
      urgency: 'medium',
      density: 'focused',
      flow: ['refunds-queue', 'failed-transactions', 'chargebacks-disputes', 'settlement-status'],
      secondary: ['reserve-liquidity', 'top-merchants', 'webhook-delivery'],
      navigation: ['Refund Queue', 'Original Tx', 'Dispute Guard', 'Payout Impact'],
      controls: ['Approve Auto-Eligible', 'Prioritize Urgent SLA', 'Batch SEPA Reversals'],
    },
    roleVariations: {
      'support-agent': {
        density: 'expanded',
        flow: ['refunds-queue', 'chargebacks-disputes', 'failed-transactions', 'top-merchants'],
        secondary: ['settlement-status', 'webhook-delivery'],
        navigation: ['SLA Queue', 'Dispute Check', 'Transaction Lookup', 'Merchant Context'],
        controls: ['Approve Auto-Eligible', 'Issue Manual Credit', 'Send Receipt Webhook'],
      },
      'ops-engineer': {
        density: 'focused',
        flow: ['refunds-queue', 'settlement-status', 'webhook-delivery', 'sla-incidents'],
        secondary: ['reserve-liquidity', 'failed-transactions'],
        navigation: ['Pending Queue', 'Clearing Rails', 'Event Dispatch', 'Rail Incidents'],
        controls: ['Flush Stuck Reversals', 'Replay Refund Webhooks', 'Check Rail SLA'],
      },
      executive: {
        density: 'compact',
        flow: ['refunds-queue', 'reserve-liquidity', 'chargebacks-disputes', 'revenue-trend'],
        secondary: ['settlement-status', 'top-merchants'],
        navigation: ['Queue Volume', 'Liquidity Cover', 'Dispute Overlap', 'Net Revenue'],
        controls: ['Audit SLA Breaches', 'Approve High-Value Refund', 'Export Summary'],
      },
    },
  },
  {
    intent: 'settlement_check',
    label: 'Treasury & Settlement Check',
    keywords: [
      'settlement',
      'settlements',
      'payout',
      'payouts',
      'batch',
      'ach',
      'fednow',
      'sepa',
      'faster payments',
      'treasury',
      'liquidity',
      'reserve',
      'reserves',
      'float',
      'fx',
      'currency',
      // Hindi & Kannada
      'निपटान',
      'भुगतान बैच',
      'तरलता',
      'ಇತ್ಯರ್ಥ',
      'ಪಾವತಿ ಬ್ಯಾಚ್',
      'ದ್ರವ್ಯತೆ',
    ],
    baseSpec: {
      urgency: 'medium',
      density: 'focused',
      flow: ['settlement-status', 'reserve-liquidity', 'currency-fx-exposure', 'sla-incidents'],
      secondary: ['refunds-queue', 'top-merchants', 'webhook-delivery'],
      navigation: ['Payout Batches', 'Float & Reserves', 'FX Exposure', 'Rail Status'],
      controls: ['Reconcile Cut-off', 'Rebalance Operating Float', 'Switch to FedNow'],
    },
    roleVariations: {
      'ops-engineer': {
        density: 'focused',
        flow: ['settlement-status', 'sla-incidents', 'webhook-delivery', 'reserve-liquidity'],
        secondary: ['currency-fx-exposure', 'refunds-queue'],
        navigation: ['Batch Queue', 'Bank Lag Alerts', 'Payout Webhooks', 'Float Coverage'],
        controls: ['Reroute Delayed Batch', 'Replay Payout Events', 'Verify ACH Cut-off'],
      },
      executive: {
        density: 'expanded',
        flow: ['reserve-liquidity', 'settlement-status', 'currency-fx-exposure', 'revenue-trend'],
        secondary: ['top-merchants', 'refunds-queue'],
        navigation: ['Liquidity Position', 'Settlement Rails', 'FX Spread', 'Net Volume'],
        controls: ['Approve Treasury Sweep', 'Lock FX Hedge', 'Download Settlement Ledger'],
      },
      'support-agent': {
        density: 'compact',
        flow: ['settlement-status', 'top-merchants', 'refunds-queue', 'sla-incidents'],
        secondary: ['currency-fx-exposure', 'webhook-delivery'],
        navigation: ['Payout ETA', 'Merchant Account', 'Pending Refunds', 'Rail Advisories'],
        controls: ['Share Payout ETA', 'Verify Bank Trace ID', 'Escalate Delayed Batch'],
      },
    },
  },
  {
    intent: 'executive_summary',
    label: 'Executive Operations Briefing',
    keywords: [
      'executive',
      'executive summary',
      'summary',
      'overview',
      'briefing',
      'daily report',
      'morning check',
      'health check',
      'overall',
      'kpi',
      'board',
      'snapshot',
      // Hindi & Kannada
      'कार्यकारी सारांश',
      'सारांश',
      'रिपोर्ट',
      'ಕಾರ್ಯನಿರ್ವಾಹಕ ಸಾರಾಂಶ',
      'ಸಾರಾಂಶ',
      'ವರದಿ',
    ],
    baseSpec: {
      urgency: 'low',
      density: 'compact',
      flow: ['revenue-trend', 'auth-approval-rate', 'top-merchants', 'sla-incidents'],
      secondary: ['settlement-status', 'fraud-alerts', 'reserve-liquidity'],
      navigation: ['Revenue KPI', 'Auth Health', 'Key Merchants', 'Active Risks'],
      controls: ['Download Executive PDF', 'Toggle 7d Comparison', 'Share Briefing'],
    },
    roleVariations: {
      executive: {
        density: 'compact',
        flow: ['revenue-trend', 'auth-approval-rate', 'top-merchants', 'reserve-liquidity'],
        secondary: ['sla-incidents', 'fraud-alerts', 'settlement-status'],
        navigation: ['Gross & Net', 'Approval Rate', 'Top Merchants', 'Liquidity'],
        controls: ['Export Board Brief', 'Compare Prior Period', 'Open Risk Digest'],
      },
      'ops-engineer': {
        density: 'focused',
        flow: ['sla-incidents', 'error-rate-chart', 'gateway-latency', 'revenue-trend'],
        secondary: ['acquirer-routing', 'fraud-alerts', 'settlement-status'],
        navigation: ['Active Incidents', 'Error SLA', 'Latency', 'Volume'],
        controls: ['Acknowledge Incident', 'Run Synthetic Probe', 'Open Runbook'],
      },
      'support-agent': {
        density: 'compact',
        flow: ['sla-incidents', 'refunds-queue', 'failed-transactions', 'top-merchants'],
        secondary: ['fraud-alerts', 'chargebacks-disputes'],
        navigation: ['Service Status', 'Refund SLA', 'Recent Failures', 'VIP Accounts'],
        controls: ['Copy Status Update', 'Jump to Refund Queue', 'Check Merchant Health'],
      },
    },
  },
];
