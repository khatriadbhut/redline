import { describe, expect, it } from "vitest";
import { blankLine } from "@/lib/draft";
import { optimiseLine } from "@/lib/engine/optimise";
import { getModel, MODELS } from "@/lib/pricing/models";
import { MIN_ADMITS, modelsAtLeast, tierFor } from "@/lib/tiers";

describe("models that make things up", () => {
  it("are never suggested for chat or agents, however well they do the task", () => {
    expect(tierFor(getModel("together-minimax-m3.1-flash"), "agentic")).toBeNull();
    for (const task of ["chat", "agentic"] as const)
      for (const model of modelsAtLeast(task, 1)) expect(model.benchmarks?.nonHallucination ?? 1).toBeGreaterThanOrEqual(MIN_ADMITS);
  });
  it("can still sort and tag, where an answer comes from a fixed list", () => expect(tierFor(getModel("gpt-6-luna"), "classification")).toBe(2));
  it("sit well below the line, so it doesn't split close neighbours", () => {
    const rates = MODELS.map((m) => m.benchmarks?.nonHallucination).filter((r): r is number => typeof r === "number");
    expect(rates.filter((r) => Math.abs(r - MIN_ADMITS) < 0.08)).toEqual([]);
  });
  it("changes the advice for an agent that applies for jobs", () => {
    const row = optimiseLine({ ...blankLine("a"), steps: 1, label: "Job applications", modelId: "gpt-6.3-astra", task: "agentic", requestsPerMonth: 3_000, inputTokens: 8_000, outputTokens: 800, prefixPercent: 0, deferrablePercent: 0 });
    expect(row.recommendedModelId).toBe("deepseek-v4.1-flash");
  });
});
