import { PROVIDERS } from "../pricing/providers";
import type { Model, TokenPrices } from "../pricing/types";
import type { WorkloadLine } from "../workload";

const MINUTES_PER_MONTH = 30 * 24 * 60;
const PER_MILLION = 1_000_000;

/**
 * Claude 4.7 and later split the same text into about 30% more tokens than older models.
 * https://platform.claude.com/docs/en/about-claude/pricing#model-pricing
 */
export const DENSE_TOKENIZER_FACTOR = 1.3;

/**
 * Output tokens added per request (for an agent, per task) when someone leaves a model that doesn't think (GPT-4o) for one that does.
 * From what Artificial Analysis paid per AA-Omniscience question at medium effort: GPT-6 Luna used about 1,745
 * output tokens and Claude Haiku 5.5 about 1,350. Those questions are hard, so this errs towards a smaller saving.
 * https://artificialanalysis.ai/evaluations/omniscience
 */
export const THINKING_ALLOWANCE = 1_500;

export const startsThinking = (from: Model, to: Model) => Boolean(from.skipsThinking && !to.skipsThinking);

/** What one line asks of a model, after adjusting for how that model counts and thinks. */
export interface Traffic {
  /** Model calls a month: requests, times the steps each one takes. */
  requests: number;
  steps: number;
  inputTokens: number;
  outputTokens: number;
  prefixTokens: number;
  /** Share of requests that can wait up to 24 hours, 0-1. */
  deferrable: number;
}

export interface Levers {
  caching: boolean;
  batching: boolean;
}

export function trafficFor(line: WorkloadLine, from: Model, to: Model): Traffic {
  // Only ever adjusts upwards. Leaving Claude probably means fewer tokens, but nobody publishes by how much.
  const factor = to.denseTokenizer && !from.denseTokenizer ? DENSE_TOKENIZER_FACTOR : 1;
  const inputTokens = line.inputTokens * factor;
  const steps = line.steps ?? 1;
  return {
    requests: line.requestsPerMonth * steps,
    steps,
    inputTokens,
    outputTokens: line.outputTokens * factor + (startsThinking(from, to) ? THINKING_ALLOWANCE / steps : 0),
    prefixTokens: (inputTokens * line.prefixPercent) / 100,
    deferrable: line.deferrablePercent / 100,
  };
}

export function fitsContext(model: Model, traffic: Traffic): boolean {
  return traffic.inputTokens + traffic.outputTokens <= model.contextWindow;
}

/** The prices a request of this size pays: some providers charge more for long prompts. */
export function priceBand(model: Model, inputTokens: number) {
  const long = model.longContext;
  if (long && inputTokens > long.above) return { prices: long.prices, deferred: long.deferredPrices };
  return { prices: model.prices, deferred: model.deferredPrices };
}

/**
 * Chance that the previous request with the same prefix was recent enough to leave it in the cache.
 * Assumes one shared prefix and requests arriving at random through the month (a Poisson process),
 * where the wait since the last request is exponentially distributed.
 */
export function cacheHitRate(requestsPerMonth: number, ttlMinutes: number): number {
  const requestsPerMinute = requestsPerMonth / MINUTES_PER_MONTH;
  return 1 - Math.exp(-ttlMinutes * requestsPerMinute);
}

export function canCache(model: Model, traffic: Traffic): boolean {
  return traffic.prefixTokens > 0 && traffic.prefixTokens >= model.minCacheTokens;
}

function plainRequestCost(p: Pick<TokenPrices, "input" | "output">, t: Traffic): number {
  return (t.inputTokens * p.input + t.outputTokens * p.output) / PER_MILLION;
}

function cachedRequestCost(model: Model, p: TokenPrices, t: Traffic): number {
  // The steps of one task follow each other in seconds, so every step after the first finds the cache warm.
  const hit = Math.max(cacheHitRate(t.requests, PROVIDERS[model.provider].cacheTtlMinutes), 1 - 1 / t.steps);
  const prefixPrice = hit * p.cachedInput + (1 - hit) * p.cacheWrite;
  const freshTokens = t.inputTokens - t.prefixTokens;
  return (t.prefixTokens * prefixPrice + freshTokens * p.input + t.outputTokens * p.output) / PER_MILLION;
}

/**
 * Monthly cost of some traffic on a model with the given levers on.
 * A request that can wait gets the batch price or the cached price, whichever is lower, never both.
 */
export function monthlyCost(model: Model, t: Traffic, levers: Levers): number {
  const { prices, deferred } = priceBand(model, t.inputTokens);

  const plain = plainRequestCost(prices, t);
  const cached = levers.caching && canCache(model, t) ? cachedRequestCost(model, prices, t) : plain;
  const live = Math.min(plain, cached);
  const waiting = levers.batching && deferred ? Math.min(live, plainRequestCost(deferred, t)) : live;

  return t.requests * ((1 - t.deferrable) * live + t.deferrable * waiting);
}
