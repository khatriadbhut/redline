import { getModel, MODELS } from "./pricing/models";
import type { BenchmarkScores, Model } from "./pricing/types";
import type { Quality, Task } from "./workload";

/** 3 = frontier, 2 = strong, 1 = basic. */
export type Tier = 1 | 2 | 3;

export const TIER_LABELS: Record<Tier, string> = { 3: "Frontier", 2: "Strong", 1: "Basic" };

export const REQUIRED_TIER: Record<Quality, Tier> = { frontier: 3, good: 2, cheapest: 1 };

/**
 * "Frontier" also needs this Artificial Analysis Intelligence Index score. Without it, a cheap model that
 * happens to do well on one benchmark would be sold to someone who asked for a frontier model.
 */
export const FRONTIER_INDEX = 47;

/** A model that invents facts in more than this share of Vectara's summaries is never suggested for reading tasks. */
export const MAX_SUMMARY_HALLUCINATION = 0.15;

/**
 * How often a model must admit it doesn't know, instead of making something up, before we suggest it for work where it
 * talks to people or acts for them. The published rates leave a wide gap here: four models are under 0.15 and the rest above 0.33.
 */
export const MIN_ADMITS = 0.25;

type Metric = "briefcase" | "automationBench" | "frontierCode" | "nonHallucination";

export interface TaskRule {
  metric: Metric;
  metricName: string;
  metricUrl: string;
  /** Lowest score for each tier. */
  frontier: number;
  strong: number;
  basic: number;
  why: string;
  /** Models placed by something other than the main metric, with the evidence. */
  placedByHand?: Partial<Record<string, { tier: Tier; reason: string; url: string }>>;
}

const EVAL = "https://artificialanalysis.ai/evaluations";

export const TASK_RULES: Record<Task, TaskRule> = {
  chat: {
    metric: "briefcase",
    metricName: "AA-Briefcase v1.1 (Elo)",
    metricUrl: `${EVAL}/aa-briefcase`,
    frontier: 1475,
    strong: 1250,
    basic: 600,
    why: "Open-ended questions answered from messy context, graded on usefulness and presentation. It is the closest public test to a real assistant.",
  },
  classification: {
    metric: "automationBench",
    metricName: "AutomationBench-AA v1.5",
    metricUrl: `${EVAL}/automationbench-aa`,
    frontier: 0.6,
    strong: 0.25,
    basic: 0.2,
    why: "Following field-level rules exactly, with zero credit for breaking one. The bar is low because tagging is far easier than the test.",
    placedByHand: {
      "groq-gpt-oss-120b": { tier: 1, reason: "0.69 on IFBench (following exact instructions), despite 0 on AutomationBench.", url: `${EVAL}/ifbench` },
      "groq-gpt-oss-20b": { tier: 1, reason: "0.65 on IFBench. No AutomationBench score is published.", url: `${EVAL}/ifbench` },
    },
  },
  summarisation: {
    metric: "briefcase",
    metricName: "AA-Briefcase v1.1 (Elo)",
    metricUrl: `${EVAL}/aa-briefcase`,
    frontier: 1475,
    strong: 1050,
    basic: 600,
    why: "Turning source files into a finished piece of writing. The strong bar is lower than for chat because the source text is supplied.",
  },
  code: {
    metric: "frontierCode",
    metricName: "FrontierCode-AA 2.0",
    metricUrl: `${EVAL}/frontiercode-2-0`,
    frontier: 0.36,
    strong: 0.23,
    basic: 0.1,
    why: "Real changes to open-source repositories, checked by tests.",
  },
  rag: {
    metric: "nonHallucination",
    metricName: "AA-Omniscience v1.1, non-hallucination rate",
    metricUrl: `${EVAL}/omniscience`,
    frontier: 0.38,
    strong: 0.38,
    basic: 0.3,
    why: "How often a model says it doesn't know instead of making something up, which is the failure that hurts document Q&A.",
  },
  agentic: {
    metric: "automationBench",
    metricName: "AutomationBench-AA v1.5",
    metricUrl: `${EVAL}/automationbench-aa`,
    frontier: 0.6,
    strong: 0.55,
    basic: 0.4,
    why: "Multi-step work across business apps. The bars are high because one bad step spoils every step after it.",
  },
};

const READING_TASKS: ReadonlySet<Task> = new Set(["summarisation", "rag"]);
/** Work where an invented fact reaches someone before anyone checks it. */
export const UNCHECKED_TASKS: ReadonlySet<Task> = new Set(["chat", "agentic"]);

export function taskScore(model: Model, task: Task): number | null {
  return model.benchmarks ? model.benchmarks[TASK_RULES[task].metric] : null;
}

function isFrontierGrade(scores: BenchmarkScores): boolean {
  return scores.intelligenceIndex !== null && scores.intelligenceIndex >= FRONTIER_INDEX;
}

/** The tier a model earns for a task, or null when it has no evidence or falls below every bar. */
export function tierFor(model: Model, task: Task): Tier | null {
  const rule = TASK_RULES[task];
  const { benchmarks } = model;
  if (!benchmarks) return null;
  if (READING_TASKS.has(task) && (benchmarks.summaryHallucination ?? 0) > MAX_SUMMARY_HALLUCINATION) return null;

  if (UNCHECKED_TASKS.has(task) && benchmarks.nonHallucination !== null && benchmarks.nonHallucination < MIN_ADMITS) return null;

  const byHand = rule.placedByHand?.[model.id];
  if (byHand) return byHand.tier;

  const score = benchmarks[rule.metric];
  if (score === null) return null;
  if (score >= rule.frontier && isFrontierGrade(benchmarks)) return 3;
  if (score >= rule.strong) return 2;
  if (score >= rule.basic) return 1;
  return null;
}

/** Current models at or above a tier for a task. */
export function modelsAtLeast(task: Task, tier: Tier): Model[] {
  return MODELS.filter((m) => m.status === "current" && (tierFor(m, task) ?? 0) >= tier);
}

export function tierOfId(modelId: string, task: Task): Tier | null {
  return tierFor(getModel(modelId), task);
}
