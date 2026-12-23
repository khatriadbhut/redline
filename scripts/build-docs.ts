/** Writes PRICING_SOURCES.md and MODEL_TIERS.md from the data the engine uses, so they can't disagree with it. */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { modelTiersDoc, pricingSourcesDoc } from "../lib/docs";

const root = join(import.meta.dirname, "..");
writeFileSync(join(root, "PRICING_SOURCES.md"), pricingSourcesDoc());
writeFileSync(join(root, "MODEL_TIERS.md"), modelTiersDoc());
