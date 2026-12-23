import { getModel } from "../pricing/models";
import { INTAKE_SYSTEM_PROMPT, intakeUserPrompt } from "./prompt";
import { intakeJsonSchema } from "./schema";

/** The model that reads descriptions. Its prices come from the same catalogue the visitor sees. */
export const INTAKE_MODEL = "gemini-3.5-flash-lite";
export const MAX_OUTPUT_TOKENS = 3_000;
export const TIMEOUT_MS = 12_000;

/** Netlify's AI gateway supplies its own address and key. Anywhere else this is Google's API. */
const baseUrl = () => (process.env.GOOGLE_GEMINI_BASE_URL || "https://generativelanguage.googleapis.com").replace(/\/$/, "");

const { input: INPUT_PRICE, output: OUTPUT_PRICE } = getModel(INTAKE_MODEL).prices;
const dollars = (inputTokens: number, outputTokens: number) =>
  (inputTokens * INPUT_PRICE + outputTokens * OUTPUT_PRICE) / 1_000_000;

export type LlmReply = { ok: true; text: string; costUsd: number } | { ok: false; reason: "timeout" | "failed"; costUsd: number | null };

const schemaText = JSON.stringify(intakeJsonSchema);

/** The most this call could cost. A token is at least one byte, so counting bytes can only overestimate. */
export function worstCaseCostUsd(description: string): number {
  const bytes = Buffer.byteLength(INTAKE_SYSTEM_PROMPT + schemaText + intakeUserPrompt(description), "utf8");
  return dollars(bytes, MAX_OUTPUT_TOKENS);
}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
}

/** One call, no retries: the visitor is waiting, and the form below the box works without us. */
export async function readDescription(description: string, apiKey: string): Promise<LlmReply> {
  try {
    const response = await fetch(`${baseUrl()}/v1beta/models/${INTAKE_MODEL}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: INTAKE_SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: intakeUserPrompt(description) }] }],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: MAX_OUTPUT_TOKENS,
          responseMimeType: "application/json",
          responseJsonSchema: intakeJsonSchema,
        },
      }),
    });
    if (!response.ok) {
      console.error("model refused the request", response.status, (await response.text()).slice(0, 300));
      // Refused requests aren't billed.
      return { ok: false, reason: "failed", costUsd: 0 };
    }

    const body = (await response.json()) as GeminiResponse;
    const usage = body.usageMetadata;
    const costUsd = usage
      ? dollars(usage.promptTokenCount ?? 0, (usage.candidatesTokenCount ?? 0) + (usage.thoughtsTokenCount ?? 0))
      : null;
    const text = body.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text ?? "").join("") ?? "";
    return text ? { ok: true, text, costUsd: costUsd ?? dollars(0, MAX_OUTPUT_TOKENS) } : { ok: false, reason: "failed", costUsd };
  } catch (error) {
    // We stopped listening, but Google may still finish and bill the call, so the cost is unknown.
    console.error("calling the model failed", error instanceof Error ? `${error.name}: ${error.message}` : error);
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return { ok: false, reason: timedOut ? "timeout" : "failed", costUsd: null };
  }
}
