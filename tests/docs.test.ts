import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { modelTiersDoc, pricingSourcesDoc, promptsDoc } from "@/lib/docs";

const read = (file: string) => readFileSync(join(import.meta.dirname, "..", file), "utf8");

describe("documents generated from the code", () => {
  it("PRICING_SOURCES.md matches the prices in the engine", () => expect(read("PRICING_SOURCES.md")).toBe(pricingSourcesDoc()));
  it("MODEL_TIERS.md matches the tiers in the engine", () => expect(read("MODEL_TIERS.md")).toBe(modelTiersDoc()));
  it("PROMPTS.md holds the prompt and schema that really run", () => expect(read("PROMPTS.md")).toBe(promptsDoc()));
});
