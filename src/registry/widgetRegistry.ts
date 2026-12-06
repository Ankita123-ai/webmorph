import { AcquirerRoutingWidget } from '../components/widgets/AcquirerRoutingWidget';
import { AuthApprovalRateWidget } from '../components/widgets/AuthApprovalRateWidget';
import { ChargebacksWidget } from '../components/widgets/ChargebacksWidget';
import { CurrencyFxWidget } from '../components/widgets/CurrencyFxWidget';
import { DeclineReasonsWidget } from '../components/widgets/DeclineReasonsWidget';
import { ErrorRateWidget } from '../components/widgets/ErrorRateWidget';
import { FailedTransactionsWidget } from '../components/widgets/FailedTransactionsWidget';
import { FraudAlertsWidget } from '../components/widgets/FraudAlertsWidget';
import { GatewayLatencyWidget } from '../components/widgets/GatewayLatencyWidget';
import { KycUnderwritingWidget } from '../components/widgets/KycUnderwritingWidget';
import { PaymentMethodsMixWidget } from '../components/widgets/PaymentMethodsMixWidget';
import { RefundsQueueWidget } from '../components/widgets/RefundsQueueWidget';
import { ReserveLiquidityWidget } from '../components/widgets/ReserveLiquidityWidget';
import { RetryRecoveryWidget } from '../components/widgets/RetryRecoveryWidget';
import { RevenueTrendWidget } from '../components/widgets/RevenueTrendWidget';
import { SettlementStatusWidget } from '../components/widgets/SettlementStatusWidget';
import { SlaIncidentsWidget } from '../components/widgets/SlaIncidentsWidget';
import { ThreeDsChallengeWidget } from '../components/widgets/ThreeDsChallengeWidget';
import { TopMerchantsWidget } from '../components/widgets/TopMerchantsWidget';
import { WebhookDeliveryWidget } from '../components/widgets/WebhookDeliveryWidget';
import type { WidgetRegistryEntry } from '../types/widget';

export const WIDGET_REGISTRY: WidgetRegistryEntry[] = [
  {
    id: 'revenue-trend',
    title: 'Revenue & Gross Volume',
    subtitle: '24h gross payment volume and net fee margin',
    category: 'revenue',
    component: RevenueTrendWidget,
    tags: ['revenue', 'volume', 'executive', 'trend'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.96,
    defaultSize: 'expanded',
  },
  {
    id: 'auth-approval-rate',
    title: 'Authorization Funnel',
    subtitle: 'Attempted to captured conversion stages',
    category: 'revenue',
    component: AuthApprovalRateWidget,
    tags: ['authorization', 'conversion', 'funnel', 'cards'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.9,
    defaultSize: 'standard',
  },
  {
    id: 'failed-transactions',
    title: 'Failed Transactions',
    subtitle: 'Live stream of declined and timed-out payments',
    category: 'reliability',
    component: FailedTransactionsWidget,
    tags: ['failures', 'declines', 'incident', 'debug'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.94,
    defaultSize: 'expanded',
  },
  {
    id: 'error-rate-chart',
    title: 'API & Gateway Error Rate',
    subtitle: '4xx client vs 5xx acquirer error rates against SLA',
    category: 'reliability',
    component: ErrorRateWidget,
    tags: ['errors', '5xx', 'sla', 'incident'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.92,
    defaultSize: 'standard',
  },
  {
    id: 'fraud-alerts',
    title: 'Fraud & Velocity Alerts',
    subtitle: 'High-risk scoring triggers and automated blocks',
    category: 'risk',
    component: FraudAlertsWidget,
    tags: ['fraud', 'risk', 'security', 'alerts'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.89,
    defaultSize: 'standard',
  },
  {
    id: 'refunds-queue',
    title: 'Refunds & Reversals Queue',
    subtitle: 'Pending merchant refunds sorted by SLA urgency',
    category: 'settlement',
    component: RefundsQueueWidget,
    tags: ['refunds', 'queue', 'operations', 'sla'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.78,
    defaultSize: 'standard',
  },
  {
    id: 'settlement-status',
    title: 'Settlement & Payout Rails',
    subtitle: 'Cleared, in-flight, and delayed bank batches',
    category: 'settlement',
    component: SettlementStatusWidget,
    tags: ['settlement', 'payouts', 'treasury', 'ach'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.86,
    defaultSize: 'standard',
  },
  {
    id: 'gateway-latency',
    title: 'Gateway Latency (P50/P95/P99)',
    subtitle: 'Authorization round-trip latency across regions',
    category: 'reliability',
    component: GatewayLatencyWidget,
    tags: ['latency', 'performance', 'p95', 'gateway'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.85,
    defaultSize: 'standard',
  },
  {
    id: 'top-merchants',
    title: 'Top Merchants',
    subtitle: 'Highest 24h volume accounts and auth performance',
    category: 'merchants',
    component: TopMerchantsWidget,
    tags: ['merchants', 'accounts', 'volume', 'revenue'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.84,
    defaultSize: 'standard',
  },
  {
    id: 'chargebacks-disputes',
    title: 'Chargebacks & Representment',
    subtitle: 'Active disputes and evidence submission deadlines',
    category: 'risk',
    component: ChargebacksWidget,
    tags: ['chargebacks', 'disputes', 'risk', 'compliance'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.81,
    defaultSize: 'standard',
  },
  {
    id: 'payment-methods-mix',
    title: 'Payment Method Mix',
    subtitle: 'Share and auth rate across card and local rails',
    category: 'revenue',
    component: PaymentMethodsMixWidget,
    tags: ['methods', 'cards', 'wallets', 'mix'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.72,
    defaultSize: 'compact',
  },
  {
    id: 'retry-recovery',
    title: 'Smart Retry Recovery',
    subtitle: 'Recovered soft declines across scheduled attempts',
    category: 'revenue',
    component: RetryRecoveryWidget,
    tags: ['retries', 'dunning', 'recovery', 'revenue'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.75,
    defaultSize: 'compact',
  },
  {
    id: 'webhook-delivery',
    title: 'Webhook Delivery Health',
    subtitle: 'Event dispatch success rate and retry backlog',
    category: 'reliability',
    component: WebhookDeliveryWidget,
    tags: ['webhooks', 'events', 'developer', 'reliability'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.74,
    defaultSize: 'compact',
  },
  {
    id: 'currency-fx-exposure',
    title: 'Multi-Currency & FX',
    subtitle: 'Volume split, FX spreads, and net positions',
    category: 'settlement',
    component: CurrencyFxWidget,
    tags: ['fx', 'currency', 'treasury', 'global'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.68,
    defaultSize: 'compact',
  },
  {
    id: 'decline-reasons',
    title: 'Top Decline Codes',
    subtitle: 'Distribution of issuer, network, and risk declines',
    category: 'reliability',
    component: DeclineReasonsWidget,
    tags: ['declines', 'codes', 'issuer', 'diagnostics'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.82,
    defaultSize: 'standard',
  },
  {
    id: 'acquirer-routing',
    title: 'Smart Acquirer Routing',
    subtitle: 'Traffic split and live failover health by processor',
    category: 'reliability',
    component: AcquirerRoutingWidget,
    tags: ['routing', 'acquirers', 'failover', 'gateway'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.83,
    defaultSize: 'standard',
  },
  {
    id: 'three-ds-challenge',
    title: '3DS 2.0 Challenge Flow',
    subtitle: 'Frictionless exemption rate vs step-up pass rates',
    category: 'risk',
    component: ThreeDsChallengeWidget,
    tags: ['3ds', 'authentication', 'friction', 'compliance'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.71,
    defaultSize: 'standard',
  },
  {
    id: 'reserve-liquidity',
    title: 'Reserves & Float Liquidity',
    subtitle: 'Operating float, rolling holds, and obligations',
    category: 'settlement',
    component: ReserveLiquidityWidget,
    tags: ['liquidity', 'reserves', 'treasury', 'float'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.76,
    defaultSize: 'standard',
  },
  {
    id: 'sla-incidents',
    title: 'Active Ops Incidents',
    subtitle: 'Live processor degradations and mitigation status',
    category: 'reliability',
    component: SlaIncidentsWidget,
    tags: ['incidents', 'sev', 'status', 'oncall'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.88,
    defaultSize: 'standard',
  },
  {
    id: 'kyc-underwriting',
    title: 'Merchant KYC & Underwriting',
    subtitle: 'Onboarding compliance queue and risk tiers',
    category: 'merchants',
    component: KycUnderwritingWidget,
    tags: ['kyc', 'aml', 'onboarding', 'compliance'],
    supportedSizes: ['compact', 'standard', 'expanded'],
    baseWeight: 0.65,
    defaultSize: 'standard',
  },
];

export const WIDGET_REGISTRY_MAP: Record<string, WidgetRegistryEntry> =
  Object.fromEntries(WIDGET_REGISTRY.map((entry) => [entry.id, entry]));

export function getWidgetById(id: string): WidgetRegistryEntry | undefined {
  return WIDGET_REGISTRY_MAP[id];
}
