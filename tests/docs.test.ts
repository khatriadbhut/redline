import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { modelTiersDoc, pricingSourcesDoc } from "@/lib/docs";

const read = (file: string) => readFileSync(join(import.meta.dirname, "..", file), "utf8");

describe("documents generated from the engine's data", () => {
  it("PRICING_SOURCES.md matches the prices in the engine", () => expect(read("PRICING_SOURCES.md")).toBe(pricingSourcesDoc()));
  it("MODEL_TIERS.md matches the tiers in the engine", () => expect(read("MODEL_TIERS.md")).toBe(modelTiersDoc()));
});
