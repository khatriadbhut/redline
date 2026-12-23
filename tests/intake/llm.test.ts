import { afterEach, describe, expect, it, vi } from "vitest";
import { readDescription, worstCaseCostUsd } from "@/lib/intake/llm";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/intake/limits";

afterEach(() => vi.unstubAllGlobals());
const answerWith = (fetcher: () => Promise<Response>) => vi.stubGlobal("fetch", vi.fn(fetcher));

describe("calling the model", () => {
  it("returns the text and works out what the call cost, thinking tokens included", async () => {
    answerWith(async () =>
      Response.json({
        candidates: [{ content: { parts: [{ text: "hmm", thought: true }, { text: '{"lines":[]}' }] } }],
        usageMetadata: { promptTokenCount: 1_000_000, candidatesTokenCount: 600_000, thoughtsTokenCount: 400_000 },
      }),
    );
    expect(await readDescription("x", "key")).toEqual({ ok: true, text: '{"lines":[]}', costUsd: 2.8 });
  });

  it("reports a timeout with an unknown cost, so the budget keeps the full amount set aside", async () => {
    answerWith(async () => {
      throw new DOMException("too slow", "TimeoutError");
    });
    expect(await readDescription("x", "key")).toEqual({ ok: false, reason: "timeout", costUsd: null });
  });

  it("treats a refused request as failed and free", async () => {
    answerWith(async () => new Response("nope", { status: 503 }));
    expect(await readDescription("x", "key")).toEqual({ ok: false, reason: "failed", costUsd: 0 });
  });

  it("never sets aside more than two cents, even for the longest description in a three-byte script", () => {
    expect(worstCaseCostUsd("क".repeat(MAX_DESCRIPTION_LENGTH))).toBeLessThan(0.02);
  });
});
