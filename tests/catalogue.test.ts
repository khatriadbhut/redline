import { describe, expect, it } from "vitest";
import { MODELS } from "@/lib/pricing/models";
import { PROVIDERS } from "@/lib/pricing/providers";

describe("price catalogue", () => {
  it("covers at least six providers, each with an official https source and a date", () => {
    expect(new Set(MODELS.filter((m) => m.status === "current").map((m) => m.provider)).size).toBeGreaterThanOrEqual(6);
    for (const m of MODELS) {
      expect(m.priceUrl).toMatch(/^https:\/\//);
      expect(m.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("has no duplicate ids and no impossible prices", () => {
    expect(new Set(MODELS.map((m) => m.id)).size).toBe(MODELS.length);
    for (const m of MODELS) {
      expect(m.prices.input).toBeGreaterThan(0);
      expect(m.prices.cachedInput).toBeLessThan(m.prices.input);
      expect(m.prices.cacheWrite).toBeGreaterThanOrEqual(m.prices.input);
      if (m.deferredPrices) expect(m.deferredPrices.input).toBeLessThan(m.prices.input);
      expect(Boolean(m.deferredPrices)).toBe(Boolean(PROVIDERS[m.provider].deferred));
    }
  });

  it("only suggests models that have benchmark evidence", () => {
    for (const m of MODELS.filter((x) => x.status === "current")) expect(m.benchmarks?.url).toMatch(/^https:\/\//);
  });
});
