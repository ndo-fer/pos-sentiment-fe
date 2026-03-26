const SENTIMENT_API_URL = (
  process.env.NEXT_PUBLIC_SENTIMENT_API_URL ||
  process.env.NEXT_PUBLIC_HF_SPACE_URL ||
  "http://localhost:7860"
).replace(/\/+$/, "");

interface SentimentResult {
  sentiment: "positive" | "negative" | "neutral";
  confidence: number;
}

const FALLBACK_RESULT: SentimentResult = {
  sentiment: "neutral",
  confidence: 0,
};

function isSentimentLabel(
  value: unknown
): value is SentimentResult["sentiment"] {
  return value === "positive" || value === "negative" || value === "neutral";
}

function normalizeSentimentResult(value: unknown): SentimentResult | null {
  if (!value || typeof value !== "object") return null;

  const result = value as {
    sentiment?: unknown;
    confidence?: unknown;
  };

  if (!isSentimentLabel(result.sentiment)) return null;

  return {
    sentiment: result.sentiment,
    confidence:
      typeof result.confidence === "number" && Number.isFinite(result.confidence)
        ? result.confidence
        : 0,
  };
}

function extractSentimentResult(payload: unknown): SentimentResult | null {
  if (Array.isArray(payload)) {
    for (const item of payload) {
      const result = normalizeSentimentResult(item);

      if (result) return result;
    }

    return null;
  }

  return normalizeSentimentResult(payload);
}

function parseGradioCompleteEvent(eventStream: string): unknown | null {
  let currentEvent = "";
  let currentData: string[] = [];

  const flushEvent = () => {
    if (currentEvent !== "complete" || currentData.length === 0) {
      currentEvent = "";
      currentData = [];
      return null;
    }

    const rawData = currentData.join("\n");

    currentEvent = "";
    currentData = [];

    try {
      return JSON.parse(rawData);
    } catch {
      return null;
    }
  };

  for (const line of eventStream.split(/\r?\n/)) {
    if (line.startsWith("event:")) {
      currentEvent = line.slice("event:".length).trim();
      continue;
    }

    if (line.startsWith("data:")) {
      currentData.push(line.slice("data:".length).trimStart());
      continue;
    }

    if (line.trim() === "") {
      const parsed = flushEvent();

      if (parsed !== null) return parsed;
    }
  }

  return flushEvent();
}

async function analyzeWithGradioApi(text: string): Promise<SentimentResult | null> {
  const callRes = await fetch(`${SENTIMENT_API_URL}/gradio_api/call/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: [text] }),
  });

  if (!callRes.ok) {
    throw new Error(`Gradio API error: ${callRes.status}`);
  }

  const callJson = (await callRes.json()) as { event_id?: string };

  if (!callJson.event_id) return null;

  const resultRes = await fetch(
    `${SENTIMENT_API_URL}/gradio_api/call/predict/${callJson.event_id}`,
    {
      headers: { Accept: "text/event-stream" },
    }
  );

  if (!resultRes.ok) {
    throw new Error(`Gradio result error: ${resultRes.status}`);
  }

  const eventStream = await resultRes.text();
  const payload = parseGradioCompleteEvent(eventStream);

  return extractSentimentResult(payload);
}

async function analyzeWithLegacyApi(text: string): Promise<SentimentResult | null> {
  const res = await fetch(`${SENTIMENT_API_URL}/api/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: [text] }),
  });

  if (!res.ok) {
    throw new Error(`Legacy API error: ${res.status}`);
  }

  const json = await res.json();

  return extractSentimentResult(json.data?.[0]);
}

export async function analyzeSentiment(text: string): Promise<SentimentResult> {
  if (!text.trim()) {
    return FALLBACK_RESULT;
  }

  const errors: string[] = [];

  for (const analyze of [analyzeWithGradioApi, analyzeWithLegacyApi]) {
    try {
      const result = await analyze(text);

      if (result) return result;
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }

  console.error(
    "Sentiment analysis failed:",
    errors.length > 0 ? errors.join(" | ") : "Unknown error"
  );

  return FALLBACK_RESULT;
}
