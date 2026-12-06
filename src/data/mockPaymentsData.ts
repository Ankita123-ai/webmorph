export interface RevenuePoint {
  time: string;
  grossVolume: number; // USD in thousands
  netRevenue: number; // USD in thousands
  txCount: number;
}

export const REVENUE_TREND_24H: RevenuePoint[] = [
  { time: '00:00', grossVolume: 1420, netRevenue: 41.2, txCount: 18400 },
  { time: '02:00', grossVolume: 1180, netRevenue: 34.4, txCount: 15120 },
  { time: '04:00', grossVolume: 1090, netRevenue: 31.8, txCount: 13900 },
  { time: '06:00', grossVolume: 1640, netRevenue: 47.9, txCount: 21450 },
  { time: '08:00', grossVolume: 2490, netRevenue: 72.1, txCount: 31800 },
  { time: '10:00', grossVolume: 3310, netRevenue: 96.4, txCount: 42100 },
  { time: '12:00', grossVolume: 3780, netRevenue: 110.2, txCount: 48900 },
  { time: '14:00', grossVolume: 4120, netRevenue: 120.8, txCount: 53400 },
  { time: '16:00', grossVolume: 3940, netRevenue: 115.1, txCount: 50200 },
  { time: '18:00', grossVolume: 3560, netRevenue: 103.6, txCount: 45100 },
  { time: '20:00', grossVolume: 2980, netRevenue: 86.9, txCount: 37900 },
  { time: '22:00', grossVolume: 2240, netRevenue: 65.3, txCount: 28600 },
];

export interface FailedTransaction {
  id: string;
  merchant: string;
  amount: number;
  currency: string;
  code: string;
  reason: string;
  gateway: string;
  method: string;
  timestamp: string;
  retryable: boolean;
}

export const FAILED_TRANSACTIONS: FailedTransaction[] = [
  {
    id: 'tx_98421a',
    merchant: 'Veloce Cloud',
    amount: 4290.0,
    currency: 'USD',
    code: 'gateway_502',
    reason: 'Upstream acquirer timeout',
    gateway: 'Adyen US-East',
    method: 'Visa •• 4821',
    timestamp: '14:21:08',
    retryable: true,
  },
  {
    id: 'tx_98420f',
    merchant: 'Kinetix Commerce',
    amount: 184.5,
    currency: 'EUR',
    code: 'do_not_honor',
    reason: 'Issuer generic decline',
    gateway: 'Checkout EU',
    method: 'Mastercard •• 9914',
    timestamp: '14:20:42',
    retryable: true,
  },
  {
    id: 'tx_98419c',
    merchant: 'Aether AI',
    amount: 1250.0,
    currency: 'USD',
    code: '3ds_timeout',
    reason: 'Challenge window expired',
    gateway: 'Chase Paymentech',
    method: 'Amex •• 1004',
    timestamp: '14:19:55',
    retryable: false,
  },
  {
    id: 'tx_98417e',
    merchant: 'NordicPay Retail',
    amount: 642.8,
    currency: 'GBP',
    code: 'insufficient_funds',
    reason: 'Balance below auth amount',
    gateway: 'Worldpay UK',
    method: 'Visa •• 3319',
    timestamp: '14:18:19',
    retryable: true,
  },
  {
    id: 'tx_98415b',
    merchant: 'Solstice Travel',
    amount: 2890.0,
    currency: 'USD',
    code: 'suspected_fraud',
    reason: 'BIN / IP velocity mismatch',
    gateway: 'Adyen US-West',
    method: 'Visa •• 7742',
    timestamp: '14:16:04',
    retryable: false,
  },
  {
    id: 'tx_98412d',
    merchant: 'Helios Freight',
    amount: 7410.0,
    currency: 'USD',
    code: 'gateway_502',
    reason: 'TLS handshake reset',
    gateway: 'Chase Paymentech',
    method: 'ACH Direct',
    timestamp: '14:14:37',
    retryable: true,
  },
];

export interface ErrorRatePoint {
  time: string;
  rate4xx: number; // %
  rate5xx: number; // %
  slaCap: number; // %
}

export const ERROR_RATE_SERIES: ErrorRatePoint[] = [
  { time: '10:00', rate4xx: 0.42, rate5xx: 0.08, slaCap: 0.5 },
  { time: '10:30', rate4xx: 0.45, rate5xx: 0.09, slaCap: 0.5 },
  { time: '11:00', rate4xx: 0.39, rate5xx: 0.07, slaCap: 0.5 },
  { time: '11:30', rate4xx: 0.48, rate5xx: 0.14, slaCap: 0.5 },
  { time: '12:00', rate4xx: 0.53, rate5xx: 0.28, slaCap: 0.5 },
  { time: '12:30', rate4xx: 0.61, rate5xx: 0.41, slaCap: 0.5 },
  { time: '13:00', rate4xx: 0.51, rate5xx: 0.22, slaCap: 0.5 },
  { time: '13:30', rate4xx: 0.44, rate5xx: 0.12, slaCap: 0.5 },
  { time: '14:00', rate4xx: 0.41, rate5xx: 0.09, slaCap: 0.5 },
  { time: '14:20', rate4xx: 0.38, rate5xx: 0.08, slaCap: 0.5 },
];

export interface FraudAlert {
  id: string;
  merchant: string;
  rule: string;
  riskScore: number;
  amount: number;
  currency: string;
  countryPair: string;
  status: 'blocked' | 'review' | 'escalated';
  age: string;
}

export const FRAUD_ALERTS: FraudAlert[] = [
  {
    id: 'frd_3091',
    merchant: 'Solstice Travel',
    rule: 'Card testing velocity > 18/min',
    riskScore: 96,
    amount: 2890,
    currency: 'USD',
    countryPair: 'US → NG',
    status: 'blocked',
    age: '2m',
  },
  {
    id: 'frd_3089',
    merchant: 'Aether AI',
    rule: 'Impossible travel + disposable email',
    riskScore: 89,
    amount: 1490,
    currency: 'USD',
    countryPair: 'DE → BR',
    status: 'escalated',
    age: '6m',
  },
  {
    id: 'frd_3084',
    merchant: 'Kinetix Commerce',
    rule: 'BIN mismatch on high-ticket SKU',
    riskScore: 82,
    amount: 940,
    currency: 'EUR',
    countryPair: 'FR → RO',
    status: 'review',
    age: '11m',
  },
  {
    id: 'frd_3078',
    merchant: 'NordicPay Retail',
    rule: 'Device fingerprint cluster (14 accts)',
    riskScore: 78,
    amount: 615,
    currency: 'GBP',
    countryPair: 'GB → GB',
    status: 'review',
    age: '19m',
  },
  {
    id: 'frd_3072',
    merchant: 'Veloce Cloud',
    rule: 'Prepaid card + proxy ASN',
    riskScore: 74,
    amount: 320,
    currency: 'USD',
    countryPair: 'CA → US',
    status: 'blocked',
    age: '27m',
  },
];

export interface RefundItem {
  id: string;
  merchant: string;
  amount: number;
  currency: string;
  reason: string;
  rail: string;
  slaRemaining: string;
  priority: 'urgent' | 'normal';
  autoEligible: boolean;
}

export const REFUNDS_QUEUE: RefundItem[] = [
  {
    id: 'ref_7741',
    merchant: 'Solstice Travel',
    amount: 1840.0,
    currency: 'USD',
    reason: 'Cancelled flight itinerary',
    rail: 'Visa Direct',
    slaRemaining: '24m',
    priority: 'urgent',
    autoEligible: false,
  },
  {
    id: 'ref_7738',
    merchant: 'Kinetix Commerce',
    amount: 219.0,
    currency: 'EUR',
    reason: 'Duplicate capture',
    rail: 'SEPA Reversal',
    slaRemaining: '1h 12m',
    priority: 'urgent',
    autoEligible: true,
  },
  {
    id: 'ref_7735',
    merchant: 'Veloce Cloud',
    amount: 540.0,
    currency: 'USD',
    reason: 'Plan downgrade prorated',
    rail: 'Card Credit',
    slaRemaining: '3h 40m',
    priority: 'normal',
    autoEligible: true,
  },
  {
    id: 'ref_7729',
    merchant: 'NordicPay Retail',
    amount: 312.5,
    currency: 'GBP',
    reason: 'Item out of stock',
    rail: 'Faster Payments',
    slaRemaining: '4h 15m',
    priority: 'normal',
    autoEligible: true,
  },
  {
    id: 'ref_7724',
    merchant: 'Helios Freight',
    amount: 3250.0,
    currency: 'USD',
    reason: 'Partial shipment adjustment',
    rail: 'ACH Credit',
    slaRemaining: '5h 50m',
    priority: 'normal',
    autoEligible: false,
  },
];

export interface SettlementBatch {
  rail: string;
  batchId: string;
  amountMillions: number;
  currency: string;
  payoutsCount: number;
  status: 'settled' | 'in_flight' | 'delayed';
  eta: string;
}

export const SETTLEMENT_BATCHES: SettlementBatch[] = [
  {
    rail: 'FedNow Instant',
    batchId: 'STL-FN-904',
    amountMillions: 12.4,
    currency: 'USD',
    payoutsCount: 1840,
    status: 'settled',
    eta: 'Cleared 14:00',
  },
  {
    rail: 'ACH Same-Day',
    batchId: 'STL-ACH-412',
    amountMillions: 28.9,
    currency: 'USD',
    payoutsCount: 4120,
    status: 'in_flight',
    eta: 'Cut-off 16:30',
  },
  {
    rail: 'SEPA Instant',
    batchId: 'STL-SEP-218',
    amountMillions: 9.6,
    currency: 'EUR',
    payoutsCount: 2310,
    status: 'settled',
    eta: 'Cleared 13:45',
  },
  {
    rail: 'Faster Payments',
    batchId: 'STL-FPS-119',
    amountMillions: 5.2,
    currency: 'GBP',
    payoutsCount: 980,
    status: 'delayed',
    eta: '+18m bank queue',
  },
  {
    rail: 'Card Acquirer Net',
    batchId: 'STL-ACQ-882',
    amountMillions: 19.7,
    currency: 'USD',
    payoutsCount: 645,
    status: 'in_flight',
    eta: 'T+1 06:00',
  },
];

export interface LatencyPoint {
  time: string;
  p50: number;
  p95: number;
  p99: number;
}

export const GATEWAY_LATENCY: LatencyPoint[] = [
  { time: '13:30', p50: 112, p95: 238, p99: 410 },
  { time: '13:40', p50: 118, p95: 245, p99: 432 },
  { time: '13:50', p50: 114, p95: 232, p99: 398 },
  { time: '14:00', p50: 129, p95: 284, p99: 520 },
  { time: '14:10', p50: 124, p95: 268, p99: 475 },
  { time: '14:20', p50: 116, p95: 241, p99: 418 },
];

export interface MerchantRow {
  id: string;
  name: string;
  vertical: string;
  volume24h: number; // USD millions
  authRate: number; // %
  deltaPct: number;
  tier: 'Enterprise' | 'Growth';
}

export const TOP_MERCHANTS: MerchantRow[] = [
  { id: 'm_1', name: 'Veloce Cloud', vertical: 'SaaS / Infra', volume24h: 8.42, authRate: 98.4, deltaPct: 12.4, tier: 'Enterprise' },
  { id: 'm_2', name: 'Kinetix Commerce', vertical: 'Retail', volume24h: 6.18, authRate: 96.9, deltaPct: 8.1, tier: 'Enterprise' },
  { id: 'm_3', name: 'Solstice Travel', vertical: 'Hospitality', volume24h: 4.95, authRate: 93.2, deltaPct: -3.4, tier: 'Enterprise' },
  { id: 'm_4', name: 'Aether AI', vertical: 'AI / API', volume24h: 4.12, authRate: 97.6, deltaPct: 24.8, tier: 'Enterprise' },
  { id: 'm_5', name: 'NordicPay Retail', vertical: 'Omnichannel', volume24h: 3.44, authRate: 95.8, deltaPct: 4.2, tier: 'Growth' },
  { id: 'm_6', name: 'Helios Freight', vertical: 'B2B Logistics', volume24h: 2.89, authRate: 98.9, deltaPct: 6.7, tier: 'Enterprise' },
];

export interface ChargebackCase {
  id: string;
  merchant: string;
  reasonCode: string;
  label: string;
  amount: number;
  stage: 'evidence_due' | 'submitted' | 'won' | 'lost';
  daysLeft: number;
}

export const CHARGEBACK_CASES: ChargebackCase[] = [
  { id: 'cb_512', merchant: 'Solstice Travel', reasonCode: '10.4', label: 'Other Fraud — Card Absent', amount: 2450, stage: 'evidence_due', daysLeft: 2 },
  { id: 'cb_509', merchant: 'Kinetix Commerce', reasonCode: '13.1', label: 'Merchandise Not Received', amount: 680, stage: 'evidence_due', daysLeft: 4 },
  { id: 'cb_504', merchant: 'Aether AI', reasonCode: '4853', label: 'Cancelled Recurring', amount: 399, stage: 'submitted', daysLeft: 9 },
  { id: 'cb_498', merchant: 'Veloce Cloud', reasonCode: '10.4', label: 'Unauthorized API Usage', amount: 1200, stage: 'won', daysLeft: 0 },
  { id: 'cb_491', merchant: 'NordicPay Retail', reasonCode: '13.3', label: 'Not as Described', amount: 410, stage: 'submitted', daysLeft: 11 },
];

export interface AuthFunnelStage {
  stage: string;
  count: number;
  pct: number;
}

export const AUTH_FUNNEL: AuthFunnelStage[] = [
  { stage: 'Attempted', count: 412800, pct: 100.0 },
  { stage: 'Pre-Risk Pass', count: 406195, pct: 98.4 },
  { stage: '3DS Verified', count: 399590, pct: 96.8 },
  { stage: 'Issuer Approved', count: 393811, pct: 95.4 },
  { stage: 'Captured', count: 391747, pct: 94.9 },
];

export interface PaymentMethodSlice {
  method: string;
  sharePct: number;
  volumeM: number;
  authRate: number;
}

export const PAYMENT_METHODS_MIX: PaymentMethodSlice[] = [
  { method: 'Visa', sharePct: 41.2, volumeM: 12.9, authRate: 96.8 },
  { method: 'Mastercard', sharePct: 26.4, volumeM: 8.3, authRate: 96.1 },
  { method: 'Apple Pay', sharePct: 12.8, volumeM: 4.0, authRate: 98.7 },
  { method: 'ACH / Direct', sharePct: 9.6, volumeM: 3.0, authRate: 99.1 },
  { method: 'Amex', sharePct: 6.1, volumeM: 1.9, authRate: 94.9 },
  { method: 'SEPA / Local', sharePct: 3.9, volumeM: 1.2, authRate: 97.4 },
];

export interface RetryAttemptStat {
  attempt: string;
  eligible: number;
  recovered: number;
  recoveryRate: number;
}

export const RETRY_RECOVERY_STATS: RetryAttemptStat[] = [
  { attempt: 'Attempt #1 (+15m)', eligible: 4820, recovered: 1640, recoveryRate: 34.0 },
  { attempt: 'Attempt #2 (+6h)', eligible: 3180, recovered: 890, recoveryRate: 28.0 },
  { attempt: 'Attempt #3 (+24h)', eligible: 2290, recovered: 481, recoveryRate: 21.0 },
  { attempt: 'Attempt #4 (+72h)', eligible: 1809, recovered: 253, recoveryRate: 14.0 },
];

export interface WebhookEndpointHealth {
  endpoint: string;
  merchant: string;
  successRate: number;
  p95Ms: number;
  queuedRetries: number;
  status: 'healthy' | 'degraded';
}

export const WEBHOOK_ENDPOINTS: WebhookEndpointHealth[] = [
  { endpoint: '/v1/hooks/payments', merchant: 'Veloce Cloud', successRate: 99.98, p95Ms: 84, queuedRetries: 2, status: 'healthy' },
  { endpoint: '/api/stripe-bridge', merchant: 'Aether AI', successRate: 99.91, p95Ms: 112, queuedRetries: 7, status: 'healthy' },
  { endpoint: '/webhooks/settlement', merchant: 'Solstice Travel', successRate: 94.2, p95Ms: 920, queuedRetries: 148, status: 'degraded' },
  { endpoint: '/events/orders', merchant: 'Kinetix Commerce', successRate: 99.84, p95Ms: 145, queuedRetries: 11, status: 'healthy' },
  { endpoint: '/hooks/payouts', merchant: 'Helios Freight', successRate: 99.95, p95Ms: 98, queuedRetries: 0, status: 'healthy' },
];

export interface CurrencyExposure {
  currency: string;
  volumeM: number;
  sharePct: number;
  fxSpreadBps: number;
  netPosition: string;
}

export const CURRENCY_EXPOSURE: CurrencyExposure[] = [
  { currency: 'USD', volumeM: 18.4, sharePct: 58.6, fxSpreadBps: 0.0, netPosition: '+$2.41M' },
  { currency: 'EUR', volumeM: 6.9, sharePct: 22.0, fxSpreadBps: 1.8, netPosition: '+€810K' },
  { currency: 'GBP', volumeM: 3.1, sharePct: 9.9, fxSpreadBps: 2.2, netPosition: '-£195K' },
  { currency: 'CAD', volumeM: 1.5, sharePct: 4.8, fxSpreadBps: 2.5, netPosition: '+C$320K' },
  { currency: 'JPY', volumeM: 0.9, sharePct: 2.9, fxSpreadBps: 3.1, netPosition: '+¥48M' },
  { currency: 'AUD', volumeM: 0.6, sharePct: 1.8, fxSpreadBps: 2.9, netPosition: '-A$90K' },
];

export interface DeclineReasonItem {
  code: string;
  category: 'Issuer' | 'Risk' | 'Network' | 'Validation';
  count: number;
  sharePct: number;
}

export const DECLINE_REASONS: DeclineReasonItem[] = [
  { code: 'insufficient_funds', category: 'Issuer', count: 6420, sharePct: 34.2 },
  { code: 'do_not_honor', category: 'Issuer', count: 4890, sharePct: 26.0 },
  { code: '3ds_timeout', category: 'Validation', count: 2740, sharePct: 14.6 },
  { code: 'suspected_fraud', category: 'Risk', count: 2190, sharePct: 11.7 },
  { code: 'gateway_502', category: 'Network', count: 1480, sharePct: 7.9 },
  { code: 'expired_card', category: 'Validation', count: 1050, sharePct: 5.6 },
];

export interface AcquirerRoute {
  acquirer: string;
  region: string;
  trafficPct: number;
  authRate: number;
  latencyMs: number;
  status: 'optimal' | 'failover' | 'degraded';
}

export const ACQUIRER_ROUTES: AcquirerRoute[] = [
  { acquirer: 'Adyen', region: 'US-East / EU', trafficPct: 42, authRate: 97.1, latencyMs: 108, status: 'optimal' },
  { acquirer: 'Chase Paymentech', region: 'US-Central', trafficPct: 28, authRate: 96.4, latencyMs: 134, status: 'optimal' },
  { acquirer: 'Checkout.com', region: 'EU / UK', trafficPct: 19, authRate: 96.8, latencyMs: 119, status: 'optimal' },
  { acquirer: 'Worldpay', region: 'UK / APAC', trafficPct: 11, authRate: 93.7, latencyMs: 268, status: 'degraded' },
];

export interface ThreeDsBreakdown {
  flow: string;
  volumePct: number;
  completionRate: number;
  avgSeconds: number;
}

export const THREE_DS_METRICS: ThreeDsBreakdown[] = [
  { flow: 'Frictionless (TRA / Exemption)', volumePct: 74.2, completionRate: 99.1, avgSeconds: 0.4 },
  { flow: 'Biometric App Challenge', volumePct: 16.4, completionRate: 91.6, avgSeconds: 11.2 },
  { flow: 'SMS OTP Challenge', volumePct: 7.8, completionRate: 78.4, avgSeconds: 34.5 },
  { flow: 'Fallback / Decoupled', volumePct: 1.6, completionRate: 64.0, avgSeconds: 52.0 },
];

export interface LiquidityPool {
  label: string;
  amountM: number;
  deltaLabel: string;
  utilizationPct: number;
}

export const RESERVE_LIQUIDITY: LiquidityPool[] = [
  { label: 'Available Operating Float', amountM: 46.8, deltaLabel: '+$3.2M vs 24h', utilizationPct: 68 },
  { label: 'Merchant Rolling Reserves', amountM: 14.2, deltaLabel: '8.5% avg hold', utilizationPct: 42 },
  { label: 'Next Settlement Obligation', amountM: 28.9, deltaLabel: 'Due 16:30 EST', utilizationPct: 84 },
];

export interface OpsIncident {
  id: string;
  title: string;
  severity: 'sev2' | 'sev3' | 'resolved';
  rail: string;
  owner: string;
  duration: string;
  impact: string;
}

export const SLA_INCIDENTS: OpsIncident[] = [
  {
    id: 'INC-408',
    title: 'Worldpay UK elevated P99 latency & 502s',
    severity: 'sev2',
    rail: 'Card Acquiring · UK',
    owner: 'R. Chen',
    duration: '14m active',
    impact: '11% traffic auto-shifted to Checkout.com',
  },
  {
    id: 'INC-407',
    title: 'Faster Payments bank clearing queue lag',
    severity: 'sev3',
    rail: 'UK Payouts',
    owner: 'M. Patel',
    duration: '18m active',
    impact: '£5.2M batch delayed < 25m',
  },
  {
    id: 'INC-405',
    title: 'Solstice Travel webhook consumer 504s',
    severity: 'sev3',
    rail: 'Event Bus',
    owner: 'S. Alvarez',
    duration: '32m active',
    impact: '148 events buffered in retry queue',
  },
  {
    id: 'INC-402',
    title: 'Adyen US-East TLS certificate rotation spike',
    severity: 'resolved',
    rail: 'Card Acquiring · US',
    owner: 'K. Okafor',
    duration: 'Resolved 12:48',
    impact: '0.28% transient 5xx for 9m',
  },
];

export interface KycReviewItem {
  id: string;
  merchant: string;
  country: string;
  projectedMonthlyM: number;
  stage: 'beneficial_owner' | 'sanctions_hit' | 'bank_verify' | 'ready';
  riskTier: 'low' | 'medium' | 'high';
  ageHours: number;
}

export const KYC_QUEUE: KycReviewItem[] = [
  { id: 'kyc_892', merchant: 'Lumina Robotics', country: 'DE', projectedMonthlyM: 3.2, stage: 'sanctions_hit', riskTier: 'high', ageHours: 4.5 },
  { id: 'kyc_889', merchant: 'HarborPay B2B', country: 'US', projectedMonthlyM: 8.5, stage: 'beneficial_owner', riskTier: 'medium', ageHours: 11.2 },
  { id: 'kyc_885', merchant: 'Boreal Games', country: 'CA', projectedMonthlyM: 1.9, stage: 'bank_verify', riskTier: 'low', ageHours: 16.0 },
  { id: 'kyc_881', merchant: 'Marigold Health', country: 'GB', projectedMonthlyM: 2.4, stage: 'ready', riskTier: 'low', ageHours: 21.8 },
];
