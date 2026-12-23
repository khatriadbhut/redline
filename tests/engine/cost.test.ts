import { describe, expect, it } from "vitest";
import { cacheHitRate, monthlyCost, THINKING_ALLOWANCE, trafficFor } from "@/lib/engine/cost";
import { getModel } from "@/lib/pricing/models";
import { line } from "../helpers";

const OFF = { caching: false, batching: false };
const traffic = (id: string, overrides = {}) => {
  const model = getModel(id);
  return trafficFor(line({ modelId: id, ...overrides }), model, model);
};

describe("monthly cost", () => {
  it("multiplies tokens by the published price", () => {
    // 100,000 requests x (2,000 x $8 + 500 x $40) / 1M = $3,600
    expect(monthlyCost(getModel("gpt-6.3-astra"), traffic("gpt-6.3-astra"), OFF)).toBeCloseTo(3600, 6);
  });

  it("charges half for the share that can wait, and full price for the rest", () => {
    const t = traffic("claude-opus-5.6", { deferrablePercent: 40 });
    const full = monthlyCost(getModel("claude-opus-5.6"), t, OFF);
    expect(monthlyCost(getModel("claude-opus-5.6"), t, { caching: false, batching: true })).toBeCloseTo(full * 0.8, 6);
  });

  it("gives Together's chat models no batch discount, because Together sells none", () => {
    const id = "together-kimi-k3.1-pro";
    const t = traffic(id, { deferrablePercent: 100 });
    expect(monthlyCost(getModel(id), t, { caching: false, batching: true })).toBe(monthlyCost(getModel(id), t, OFF));
  });

  it("moves DeepSeek work that can wait to off-peak prices", () => {
    const id = "deepseek-v4.1-flash";
    const t = traffic(id, { requestsPerMonth: 1_000_000, inputTokens: 1_000, outputTokens: 1_000, deferrablePercent: 100 });
    // 1,000M tokens in at $0.15 and 1,000M out at $0.60
    expect(monthlyCost(getModel(id), t, { caching: false, batching: true })).toBeCloseTo(750, 6);
    expect(monthlyCost(getModel(id), t, OFF)).toBeGreaterThan(750);
  });

  it("uses the long-prompt price above the provider's threshold", () => {
    const haiku = getModel("claude-haiku-5.5");
    const short = monthlyCost(haiku, traffic(haiku.id, { inputTokens: 100_000, outputTokens: 1 }), OFF);
    const long = monthlyCost(haiku, traffic(haiku.id, { inputTokens: 100_001, outputTokens: 1 }), OFF);
    expect(long / short).toBeCloseTo(5, 2);
  });

  it("adds 30% more tokens when moving to Claude's newer tokenizer, and never removes any", () => {
    const from = getModel("gpt-6.3-astra");
    const claude = getModel("claude-opus-5.6");
    expect(trafficFor(line(), from, claude).inputTokens).toBeCloseTo(2_600);
    expect(trafficFor(line(), claude, from).inputTokens).toBe(2_000);
  });

  it("adds thinking tokens when the old model doesn't think and the new one does", () => {
    const old = getModel("gpt-4o");
    expect(trafficFor(line(), old, getModel("gpt-6-luna")).outputTokens).toBe(500 + THINKING_ALLOWANCE);
    expect(trafficFor(line(), old, getModel("gemini-3.5-flash-lite")).outputTokens).toBe(500);
  });
});

describe("prompt caching", () => {
  const on = { caching: true, batching: false };

  it("expects almost every request to hit when traffic is busy, and almost none when it is quiet", () => {
    expect(cacheHitRate(1_000_000, 5)).toBeGreaterThan(0.99);
    expect(cacheHitRate(100, 5)).toBeLessThan(0.02);
  });

  it("does nothing when the repeated part is shorter than the provider's minimum", () => {
    const t = traffic("gemini-4-neon", { prefixPercent: 100, inputTokens: 4_000 }); // Gemini needs 4,096
    expect(monthlyCost(getModel("gemini-4-neon"), t, on)).toBe(monthlyCost(getModel("gemini-4-neon"), t, OFF));
  });

  it("never costs more than not caching, even when cache writes would", () => {
    const t = traffic("claude-opus-5.6", { requestsPerMonth: 50, prefixPercent: 90, inputTokens: 10_000 });
    expect(monthlyCost(getModel("claude-opus-5.6"), t, on)).toBe(monthlyCost(getModel("claude-opus-5.6"), t, OFF));
  });
});
