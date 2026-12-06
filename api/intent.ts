const KNOWN_INTENTS = [
  'investigate_failures',
  'review_revenue',
  'fraud_response',
  'process_refunds',
  'settlement_check',
  'executive_summary',
  'full_dashboard',
] as const;

type KnownIntent = (typeof KNOWN_INTENTS)[number];

interface IntentApiResponse {
  intent: KnownIntent;
  confidence: number;
  reasons: string[];
}

interface GeminiGenerateResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
}

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function isKnownIntent(value: unknown): value is KnownIntent {
  return (
    typeof value === 'string' &&
    (KNOWN_INTENTS as readonly string[]).includes(value)
  );
}

function validateAiPayload(value: unknown): IntentApiResponse | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return null;
  }
  const record = value as Record<string, unknown>;
  if (!isKnownIntent(record.intent)) {
    return null;
  }
  if (
    typeof record.confidence !== 'number' ||
    !Number.isFinite(record.confidence) ||
    record.confidence < 0 ||
    record.confidence > 1
  ) {
    return null;
  }
  if (
    !Array.isArray(record.reasons) ||
    record.reasons.length === 0 ||
    !record.reasons.every((item) => typeof item === 'string' && item.trim().length > 0)
  ) {
    return null;
  }

  return {
    intent: record.intent,
    confidence: Number(record.confidence.toFixed(2)),
    reasons: record.reasons.map((r) => r.trim()).slice(0, 5),
  };
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body' }, 400);
  }

  if (typeof body !== 'object' || body === null) {
    return jsonResponse({ error: 'Request body must be an object' }, 400);
  }

  const { text, signals } = body as { text?: unknown; signals?: unknown };
  if (typeof text !== 'string' || text.trim().length === 0) {
    return jsonResponse({ error: 'Field "text" must be a non-empty string' }, 400);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  if (!apiKey) {
    return jsonResponse({ error: 'GEMINI_API_KEY is not configured' }, 500);
  }

  const systemPrompt = [
    'You are an intent classifier for WebMorph, a payments-operations dashboard.',
    'Classify the user query into exactly one intent from this list:',
    KNOWN_INTENTS.join(', '),
    'Return ONLY valid JSON matching: {"intent":"<one_of_the_ids>","confidence":<number 0..1>,"reasons":["<short reason>"]}.',
    'If the query is unrelated to payments operations, choose "full_dashboard" with confidence < 0.3.',
  ].join('\n');

  const userPayload = JSON.stringify({
    text: text.trim(),
    signals: signals ?? null,
  });

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  try {
    const geminiRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\nInput:\n${userPayload}` }],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!geminiRes.ok) {
      return jsonResponse(
        { error: `Upstream model error (${geminiRes.status})` },
        502,
      );
    }

    const data = (await geminiRes.json()) as GeminiGenerateResponse;
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof rawText !== 'string' || !rawText.trim()) {
      return jsonResponse({ error: 'Empty response from model' }, 502);
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return jsonResponse({ error: 'Model returned non-JSON output' }, 502);
    }

    const validated = validateAiPayload(parsed);
    if (!validated) {
      return jsonResponse(
        { error: 'Model output failed intent schema validation' },
        400,
      );
    }

    return jsonResponse(
      {
        intent: validated.intent,
        confidence: validated.confidence,
        reasons: validated.reasons,
      },
      200,
    );
  } catch {
    return jsonResponse({ error: 'Failed to reach intent model' }, 500);
  }
}
