export interface ExtractedEntities {
  merchant?: string;
  gateway?: string;
  timeWindow?: 'last hour' | 'today' | 'last 15m';
  severity?: '5xx' | 'urgent' | 'high-risk';
}

const MERCHANT_PATTERNS: { pattern: RegExp; canonical: string }[] = [
  { pattern: /\bveloce(\s+cloud)?\b/i, canonical: 'Veloce Cloud' },
  { pattern: /\bkinetix(\s+commerce)?\b/i, canonical: 'Kinetix Commerce' },
  { pattern: /\bsolstice(\s+travel)?\b/i, canonical: 'Solstice Travel' },
  { pattern: /\baether(\s+ai)?\b/i, canonical: 'Aether AI' },
  { pattern: /\bnordicpay(\s+retail)?\b/i, canonical: 'NordicPay Retail' },
  { pattern: /\bhelios(\s+freight)?\b/i, canonical: 'Helios Freight' },
];

const GATEWAY_PATTERNS: { pattern: RegExp; canonical: string }[] = [
  { pattern: /\badyen\b/i, canonical: 'Adyen' },
  { pattern: /\bchase(\s+paymentech)?\b/i, canonical: 'Chase Paymentech' },
  { pattern: /\bcheckout(\.com)?\b/i, canonical: 'Checkout' },
  { pattern: /\bworldpay\b/i, canonical: 'Worldpay' },
  { pattern: /\bstripe\b/i, canonical: 'Stripe' },
];

export function extractEntitiesFromText(text: string): ExtractedEntities {
  const result: ExtractedEntities = {};
  if (!text.trim()) return result;

  for (const m of MERCHANT_PATTERNS) {
    if (m.pattern.test(text)) {
      result.merchant = m.canonical;
      break;
    }
  }

  for (const g of GATEWAY_PATTERNS) {
    if (g.pattern.test(text)) {
      result.gateway = g.canonical;
      break;
    }
  }

  if (/\b(last\s+15\s*m|last\s+15\s*minutes|15m)\b/i.test(text)) {
    result.timeWindow = 'last 15m';
  } else if (/\b(last\s+hour|past\s+hour|1h|last\s+60\s*m)\b/i.test(text)) {
    result.timeWindow = 'last hour';
  } else if (/\b(today|24h|last\s+24\s*hours)\b/i.test(text)) {
    result.timeWindow = 'today';
  }

  if (/\b(5xx|502|504|gateway\s+error)\b/i.test(text)) {
    result.severity = '5xx';
  } else if (/\b(urgent|critical|sev2|sev-2|sla)\b/i.test(text)) {
    result.severity = 'urgent';
  } else if (/\b(high\s+risk|card\s+testing)\b/i.test(text)) {
    result.severity = 'high-risk';
  }

  return result;
}
