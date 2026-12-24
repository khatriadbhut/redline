import { PROVIDERS } from "../pricing/providers";
import { getModel, PRICES_CHECKED_ON } from "../pricing/models";
import type { Model } from "../pricing/types";
import { modelsAtLeast, REQUIRED_TIER, TASK_RULES, taskScore, TIER_LABELS, tierFor, type Tier } from "../tiers";
import { atEnd } from "../sizes";
import { type Task, type WorkloadLine } from "../workload";
import { canCache, fitsContext, type Levers, monthlyCost, priceBand, trafficFor, type Traffic } from "./cost";
import { explainLine, lineNotes } from "./explain";
import { EASY_SHARE, MISROUTED } from "./routing";
import { LEVERS, type BillResult, type LeverSavings, type LineResult, type ModelOption, type Verdict } from "./types";

/** Changing model costs an engineer real time, so a switch has to clear both of these. */
export const MIN_SWITCH_SHARE = 0.1;
export const MIN_SWITCH_DOLLARS = 10;
/** Below this, a discount isn't worth writing down. */
const MIN_LEVER_DOLLARS = 1;

/** The brief's assumption: Meterline sells capacity at a flat 20% off list price. */
export const METERLINE_DISCOUNT = 0.2;

export const LARGE_SAVINGS = 1000;
export const SMALL_SAVINGS = 50;
/** Saving less than this share of the bill counts as an efficient setup. */
const EFFICIENT_SHARE = 0.05;

const ALL_ON: Levers = { caching: true, batching: true };

interface Candidate {
  model: Model;
  tier: Tier;
  traffic: Traffic;
  /** Cost with only what the user already does today. */
  asIs: number;
  /** Cost once every lever is on. */
  best: number;
}

const worthwhile = (saving: number, of: number) => saving >= MIN_SWITCH_DOLLARS && saving >= of * MIN_SWITCH_SHARE;

const split = (t: Traffic, share: number): Traffic => ({ ...t, requests: t.requests * share });

function candidatesFor(line: WorkloadLine, current: Model, tier: Tier, habits: Levers): Candidate[] {
  return modelsAtLeast(line.task, tier)
    .map((model) => {
      const traffic = trafficFor(line, current, model);
      return {
        model,
        tier: tierFor(model, line.task) as Tier,
        traffic,
        asIs: monthlyCost(model, traffic, habits),
        best: monthlyCost(model, traffic, ALL_ON),
      };
    })
    .filter((c) => fitsContext(c.model, c.traffic))
    .sort((a, b) => a.best - b.best || compareTies(a, b, current, line.task));
}

/** Same price: stay with the vendor you already use, then take the better score. */
function compareTies(a: Candidate, b: Candidate, current: Model, task: Task): number {
  const vendor = Number(b.model.provider === current.provider) - Number(a.model.provider === current.provider);
  return vendor || (taskScore(b.model, task) ?? 0) - (taskScore(a.model, task) ?? 0);
}

interface Route {
  small: Candidate;
  share: number;
}

/** Models exactly one tier below what the line asked for, each taking the share of requests assumed to be easy. */
function routesBelow(line: WorkloadLine, current: Model, requirement: Tier, habits: Levers): Route[] {
  if (requirement === 1) return [];
  return candidatesFor(line, current, (requirement - 1) as Tier, habits)
    .filter((c) => c.tier < requirement)
    .map((small) => ({ small, share: EASY_SHARE[line.task] }));
}

export function optimiseLine(line: WorkloadLine): LineResult {
  const current = getModel(line.modelId);
  const requirement = REQUIRED_TIER[line.quality];
  const habits: Levers = { caching: line.alreadyCaching, batching: line.alreadyBatching };
  const ownTraffic = trafficFor(line, current, current);
  const currentCost = monthlyCost(current, ownTraffic, habits);

  // 1. Model. Everything after this is a percentage of the chosen model's price, so it has to come first.
  const candidates = candidatesFor(line, current, requirement, habits);
  const stayCost = monthlyCost(current, ownTraffic, ALL_ON);
  const cheapest = candidates.find((c) => c.model.id !== current.id && c.asIs <= currentCost);
  const switchTo = cheapest && worthwhile(stayCost - cheapest.best, stayCost) ? cheapest : null;
  const model = switchTo?.model ?? current;
  const traffic = switchTo?.traffic ?? ownTraffic;

  // 2. Routing. It also decides which model answers, so it comes before any discount.
  const costWith = (levers: Levers, active: Route | null) =>
    active
      ? monthlyCost(model, split(traffic, 1 - active.share * (1 - MISROUTED)), levers) +
        monthlyCost(active.small.model, split(active.small.traffic, active.share), levers)
      : monthlyCost(model, traffic, levers);

  const unrouted = costWith(ALL_ON, null);
  const meetsRequirement = (tierFor(model, line.task) ?? 0) >= requirement;
  // A route has to pay off on its own, not only once batch and caching are on, or its bar in the chart would go backwards.
  const route = (meetsRequirement ? routesBelow(line, current, requirement, habits) : [])
    .filter((r) => costWith(habits, r) <= costWith(habits, null))
    .reduce<Route | null>((best, r) => (!best || costWith(ALL_ON, r) < costWith(ALL_ON, best) ? r : best), null);
  const routeSaving = route ? unrouted - costWith(ALL_ON, route) : 0;
  const routePays = worthwhile(routeSaving, unrouted);
  const active = routePays && line.quality !== "frontier" ? route : null;

  // 3. Batch, a published discount. 4. Caching, an estimate, so it only gets what batch left behind.
  const afterModel = monthlyCost(model, traffic, habits);
  const afterRouting = costWith(habits, active);
  const batching = habits.batching || afterRouting - costWith({ ...habits, batching: true }, active) >= MIN_LEVER_DOLLARS;
  const afterBatch = costWith({ ...habits, batching }, active);
  const caching = habits.caching || afterBatch - costWith({ batching, caching: true }, active) >= MIN_LEVER_DOLLARS;
  const optimisedCost = costWith({ batching, caching }, active);

  const levers: LeverSavings = {
    downgrade: currentCost - afterModel,
    routing: afterModel - afterRouting,
    batch: afterRouting - afterBatch,
    caching: afterBatch - optimisedCost,
  };

  const result: LineResult = {
    line,
    currentTier: tierFor(current, line.task),
    currentCost,
    optimisedCost,
    savings: currentCost - optimisedCost,
    levers,
    recommendedModelId: model.id,
    recommendedTier: tierFor(model, line.task),
    usesBatch: levers.batch > 0,
    usesCaching: levers.caching > 0,
    routing: active ? { modelId: active.small.model.id, share: active.share } : null,
    optionalRouting:
      routePays && !active && route
        ? { modelId: route.small.model.id, share: route.share, savings: routeSaving }
        : null,
    reason: "",
    notes: [],
    options: topOptions(candidates, current, line),
  };
  result.reason = explainLine(result);
  result.notes = lineNotes(result, { cacheable: canCache(model, traffic) });
  return result;
}

/**
 * Three choices that differ in a way someone would care about: the cheapest, the cheapest without changing vendor,
 * and the cheapest one tier up. Gaps are filled with the next cheapest.
 */
function topOptions(candidates: Candidate[], current: Model, line: WorkloadLine): ModelOption[] {
  const [first] = candidates;
  if (!first) return [];
  const picked: Candidate[] = [first];
  const add = (c: Candidate | undefined) => {
    if (c && picked.length < 3 && !picked.includes(c)) picked.push(c);
  };
  add(candidates.find((c) => c.model.provider === current.provider));
  add(candidates.find((c) => c.tier > first.tier && !picked.includes(c)));
  for (const c of candidates) add(c);

  return picked.map((c) => {
    const { prices } = priceBand(c.model, c.traffic.inputTokens);
    return {
      modelId: c.model.id,
      tier: c.tier,
      monthlyCost: c.best,
      inputPrice: prices.input,
      outputPrice: prices.output,
      tradeOff: tradeOff(c, current, line.task),
    };
  });
}

function tradeOff(c: Candidate, current: Model, task: Task): string {
  if (c.model.id === current.id) return "What you run today, with batch and caching where they help.";

  const move =
    c.model.provider === current.provider
      ? "Same vendor, so it's a one-line change."
      : `New vendor, so you need an account with ${PROVIDERS[c.model.provider].name} and a data review.`;

  const extra = c.model.denseTokenizer && !current.denseTokenizer ? " Counts about 30% more tokens for the same text." : "";

  const before = taskScore(current, task);
  const after = taskScore(c.model, task);
  const { metricName, ...bars } = TASK_RULES[task];
  if (after === null) return move + extra;
  if (before !== null && after < before) {
    const bar = { 3: bars.frontier, 2: bars.strong, 1: bars.basic }[c.tier];
    return `${move} Scores ${formatScore(after)} on ${metricName}, down from ${formatScore(before)}. Our ${TIER_LABELS[c.tier].toLowerCase()} bar is ${formatScore(bar)}.${extra}`;
  }
  const rise = before !== null && after > before ? `, up from ${formatScore(before)}` : "";
  return `${move} Scores ${formatScore(after)} on ${metricName}${rise}.${extra}`;
}

const formatScore = (n: number) => (n > 1 ? Math.round(n).toLocaleString("en-US") : n.toFixed(2));

function verdictFor(savings: number, current: number): Verdict {
  if (savings >= LARGE_SAVINGS) return "large";
  if (savings < SMALL_SAVINGS || savings < current * EFFICIENT_SHARE) return "efficient";
  return "worthwhile";
}

const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);

const totals = (lines: WorkloadLine[]) => {
  const results = lines.map(optimiseLine);
  return { now: sum(results.map((r) => r.currentCost)), enough: sum(results.map((r) => r.optimisedCost)) };
};

function rangeFor(lines: WorkloadLine[]): BillResult["range"] {
  if (!lines.some((l) => l.sizeGuessed)) return undefined;
  const [low, high] = [totals(atEnd(lines, "low")), totals(atEnd(lines, "high"))];
  return { now: [low.now, high.now], enough: [Math.min(low.enough, high.enough), Math.max(low.enough, high.enough)] };
}

export function optimiseBill(lines: WorkloadLine[]): BillResult {
  const results = lines.map(optimiseLine);
  const range = rangeFor(lines);
  const currentMonthly = sum(results.map((r) => r.currentCost));
  const optimisedMonthly = sum(results.map((r) => r.optimisedCost));
  const monthlySavings = currentMonthly - optimisedMonthly;
  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    levers: Object.fromEntries(LEVERS.map((l) => [l, sum(results.map((r) => r.levers[l]))])) as LeverSavings,
    committedExtra: optimisedMonthly * METERLINE_DISCOUNT,
    ...(range && { range }),
    verdict: verdictFor(monthlySavings, currentMonthly),
    pricesCheckedOn: PRICES_CHECKED_ON,
  };
}
