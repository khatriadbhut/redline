/** Writes PRICING_SOURCES.md, MODEL_TIERS.md and PROMPTS.md from what the code uses, so they can't disagree with it. */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { modelTiersDoc, pricingSourcesDoc, promptsDoc } from "../lib/docs";

const root = join(import.meta.dirname, "..");
writeFileSync(join(root, "PRICING_SOURCES.md"), pricingSourcesDoc());
writeFileSync(join(root, "MODEL_TIERS.md"), modelTiersDoc());
writeFileSync(join(root, "PROMPTS.md"), promptsDoc());
