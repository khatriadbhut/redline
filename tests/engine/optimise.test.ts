import { describe, expect, it } from "vitest";
import { monthlyCost, trafficFor } from "@/lib/engine/cost";
import { optimiseBill, optimiseLine } from "@/lib/engine/optimise";
import { LEVERS } from "@/lib/engine/types";
import { getModel, MODELS } from "@/lib/pricing/models";
import { REQUIRED_TIER, tierFor } from "@/lib/tiers";
import { QUALITIES, TASKS } from "@/lib/workload";
import { line } from "../helpers";

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** Every model, task and quality, with every lever in play. */
const everyLine = MODELS.flatMap((m) =>
  TASKS.flatMap((task) =>
    QUALITIES.flatMap((quality) =>
      [false, true].map((habit) =>
        line({ modelId: m.id, task, quality, inputTokens: 9_000, prefixPercent: 70, deferrablePercent: 40, alreadyCaching: habit, alreadyBatching: habit }),
      ),
    ),
  ),
);

describe("levers are not double-counted", () => {
  it("adds up: the four levers equal the drop from the old bill to the new one", () => {
    for (const l of everyLine) {
      const r = optimiseLine(l);
      expect(sum(LEVERS.map((k) => r.levers[k]))).toBeCloseTo(r.currentCost - r.optimisedCost, 6);
    }
  });

  it("values caching on the model we recommend, not on the one we replace", () => {
    const l = line({ modelId: "gpt-6.3-astra", prefixPercent: 60 });
    const r = optimiseLine(l);
    expect(r.recommendedModelId).toBe("gpt-6.2-sol");

    const saved = (id: string) => {
      const m = getModel(id);
      const t = trafficFor(l, getModel(l.modelId), m);
      return monthlyCost(m, t, { caching: false, batching: false }) - monthlyCost(m, t, { caching: true, batching: false });
    };
    expect(r.levers.caching).toBeCloseTo(saved("gpt-6.2-sol"), 6);
    expect(r.levers.caching).toBeLessThan(saved("gpt-6.3-astra") / 3);
  });

  it("saves less than the levers would if each were measured alone and added up", () => {
    const l = line({ modelId: "gpt-6.3-astra", prefixPercent: 60, deferrablePercent: 50 });
    const astra = getModel("gpt-6.3-astra");
    const t = trafficFor(l, astra, astra);
    const base = monthlyCost(astra, t, { caching: false, batching: false });
    const r = optimiseLine(l);
    const naive =
      r.levers.downgrade +
      (base - monthlyCost(astra, t, { caching: false, batching: true })) +
      (base - monthlyCost(astra, t, { caching: true, batching: false }));
    expect(r.savings).toBeLessThan(naive);
    expect(r.optimisedCost).toBeGreaterThan(0);
  });

  it("gives no credit for caching or batching the user already does", () => {
    const l = line({ modelId: "gpt-6.2-sol", prefixPercent: 60, deferrablePercent: 50, alreadyCaching: true, alreadyBatching: true });
    const r = optimiseLine(l);
    expect(r.recommendedModelId).toBe("gpt-6.2-sol");
    expect(r.savings).toBe(0);
  });
});

describe("recommendations", () => {
  it("never makes a bill bigger, and no lever is ever negative", () => {
    for (const l of everyLine) {
      const r = optimiseLine(l);
      expect(r.optimisedCost).toBeLessThanOrEqual(r.currentCost + 1e-9);
      for (const k of LEVERS) expect(r.levers[k]).toBeGreaterThanOrEqual(-1e-9);
    }
  });

  it("only moves a line to a current model that meets the quality asked for", () => {
    for (const l of everyLine) {
      const r = optimiseLine(l);
      if (r.recommendedModelId === l.modelId) continue;
      const next = getModel(r.recommendedModelId);
      expect(next.status).toBe("current");
      expect(tierFor(next, l.task)).toBeGreaterThanOrEqual(REQUIRED_TIER[l.quality]);
    }
  });

  it("leaves out routing below frontier when the line must stay frontier, and says what it would save", () => {
    const r = optimiseLine(line({ quality: "frontier" }));
    expect(r.levers.routing).toBe(0);
    expect(r.routing).toBeNull();
    expect(r.optionalRouting?.savings).toBeGreaterThan(0);
  });

  it("pays twice for the requests a router gets wrong", () => {
    const l = line({ modelId: "gpt-6.2-sol", quality: "frontier" });
    const r = optimiseLine(l);
    const small = getModel(r.optionalRouting!.modelId);
    const share = r.optionalRouting!.share;
    const perfect = r.optimisedCost * share - monthlyCost(small, trafficFor({ ...l, requestsPerMonth: l.requestsPerMonth * share }, getModel(l.modelId), small), { caching: false, batching: false });
    expect(r.optionalRouting!.savings).toBeCloseTo(perfect - r.optimisedCost * share * 0.1, 6);
  });

  it("shows the long-prompt price when the prompt is long enough to pay it", () => {
    const { options } = optimiseLine(line({ modelId: "claude-opus-5.6", task: "rag", quality: "good", inputTokens: 150_000 }));
    const haiku = options.find((o) => o.modelId === "claude-haiku-5.5");
    if (haiku) expect(haiku.inputPrice).toBe(0.5);
    for (const o of options) expect(o.monthlyCost).toBeCloseTo((150_000 * o.inputPrice + 500 * o.outputPrice) / 10, 6);
  });

  it("does not send a prompt to a model whose context window it overflows", () => {
    const r = optimiseLine(line({ modelId: "gemini-4-neon", task: "classification", quality: "cheapest", inputTokens: 200_000 }));
    for (const o of r.options) expect(getModel(o.modelId).contextWindow).toBeGreaterThanOrEqual(200_500);
  });

  it("offers up to three different models, cheapest first", () => {
    const { options } = optimiseLine(line({ quality: "good" }));
    expect(options).toHaveLength(3);
    expect(new Set(options.map((o) => o.modelId)).size).toBe(3);
    expect(options[0].monthlyCost).toBe(Math.min(...options.map((o) => o.monthlyCost)));
  });
});

describe("the whole bill", () => {
  it("says a cheap, small setup is already efficient instead of inventing savings", () => {
    const bill = optimiseBill([line({ modelId: "gpt-6-luna", quality: "cheapest", requestsPerMonth: 10_000 })]);
    expect(bill.monthlySavings).toBe(0);
    expect(bill.verdict).toBe("efficient");
  });

  it("flags savings of $1,000 a month or more", () => {
    expect(optimiseBill([line()]).verdict).toBe("large");
  });

  it("keeps Meterline's 20% separate from the savings", () => {
    const bill = optimiseBill([line(), line({ id: "b", task: "code" })]);
    expect(bill.committedExtra).toBeCloseTo(bill.optimisedMonthly * 0.2, 6);
    expect(bill.monthlySavings).toBeCloseTo(bill.currentMonthly - bill.optimisedMonthly, 6);
    expect(bill.annualSavings).toBeCloseTo(bill.monthlySavings * 12, 6);
  });
});
