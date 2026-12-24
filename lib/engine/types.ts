import type { Tier } from "../tiers";
import type { WorkloadLine } from "../workload";

export const LEVERS = ["downgrade", "routing", "batch", "caching"] as const;
export type Lever = (typeof LEVERS)[number];

export type LeverSavings = Record<Lever, number>;

export interface ModelOption {
  modelId: string;
  tier: Tier;
  /** Monthly cost with the batch and caching levers this line can use. */
  monthlyCost: number;
  /** What this line would pay per million tokens, before batch and caching. */
  inputPrice: number;
  outputPrice: number;
  tradeOff: string;
}

export interface LineResult {
  line: WorkloadLine;
  currentTier: Tier | null;
  currentCost: number;
  optimisedCost: number;
  savings: number;
  levers: LeverSavings;
  recommendedModelId: string;
  recommendedTier: Tier | null;
  usesBatch: boolean;
  usesCaching: boolean;
  /** Routing that keeps to the quality this line asked for, and so counts towards the savings. */
  routing: { modelId: string; share: number } | null;
  /** Routing that would send easy requests below the quality asked for. Never counted. */
  optionalRouting: { modelId: string; share: number; savings: number } | null;
  /** One sentence. */
  reason: string;
  notes: string[];
  options: ModelOption[];
}

export type Verdict = "large" | "worthwhile" | "efficient";

export interface BillResult {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  levers: LeverSavings;
  /** Lowest and highest totals, when the size of a job was guessed. Missing when every size was given. */
  range?: { now: [number, number]; enough: [number, number] };
  /** 20% off list price for what is left of the bill. Shown separately, never part of the savings above. */
  committedExtra: number;
  verdict: Verdict;
  pricesCheckedOn: string;
}
