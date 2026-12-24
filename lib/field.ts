import { fitsContext, monthlyCost, trafficFor } from "./engine/cost";
import { optimiseLine } from "./engine/optimise";
import { getModel, MODELS } from "./pricing/models";
import { REQUIRED_TIER, tierFor } from "./tiers";
import type { WorkloadLine } from "./workload";

export interface Entry {
  id: string;
  name: string;
  monthly: number;
  /** Good enough for this job, by its test score, and able to read a request this long. */
  passes: boolean;
  /** Older models people still run have no published score for these tests. */
  tested: boolean;
}

export interface Field {
  tab: string;
  job: string;
  now: string;
  pick: string;
  /** Every model sold today, plus the one in use if it is older. Most expensive first. */
  entries: Entry[];
}

/** Prices one job on every model, with the discounts it could use there. The two that matter match the bill exactly. */
export function fieldFor({ tab, sentence, line }: { tab: string; sentence: string; line: WorkloadLine }): Field {
  const current = getModel(line.modelId);
  const result = optimiseLine(line);
  const entries = MODELS.filter((m) => m.status === "current" || m.id === current.id).map((model): Entry => {
    const traffic = trafficFor(line, current, model);
    const monthly =
      model.id === result.recommendedModelId ? result.optimisedCost
      : model.id === current.id ? result.currentCost
      : monthlyCost(model, traffic, { caching: true, batching: true });
    return { id: model.id, name: model.name, monthly, tested: model.status === "current", passes: model.id === result.recommendedModelId || ((tierFor(model, line.task) ?? 0) >= REQUIRED_TIER[line.quality] && fitsContext(model, traffic)) };
  });
  entries.sort((a, b) => b.monthly - a.monthly || a.name.localeCompare(b.name));
  return { tab, job: sentence, now: current.id, pick: result.recommendedModelId, entries };
}
