export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "together"
  | "groq";

/** USD per one million tokens. */
export interface TokenPrices {
  input: number;
  output: number;
  cachedInput: number;
  /** What the provider charges to write a prefix to its cache. Equal to `input` when writes are free. */
  cacheWrite: number;
}

export interface Provider {
  id: ProviderId;
  name: string;
  pricingUrl: string;
  cachingUrl: string;
  /** How long an unused cached prefix is assumed to survive, in minutes. */
  cacheTtlMinutes: number;
  cacheTtlNote: string;
  /** What work that can wait 24 hours costs, or null when there is no discount for text models. */
  deferred: { kind: "batch" | "off-peak"; label: string; url: string } | null;
  deferredNote?: string;
}

/** Independent benchmark scores. `null` means no published score, which is different from zero. */
export interface BenchmarkScores {
  /** Reasoning effort the scores were taken at. */
  effort: string;
  url: string;
  intelligenceIndex: number | null;
  briefcase: number | null;
  automationBench: number | null;
  frontierCode: number | null;
  nonHallucination: number | null;
  ifBench: number | null;
  /** Vectara share of summaries containing made-up facts, 0-1. */
  summaryHallucination?: number;
}

export type ModelRole = "flagship" | "mid" | "small";

export interface Model {
  id: string;
  name: string;
  provider: ProviderId;
  /** Legacy models can be a user's current model but are never recommended. */
  status: "current" | "legacy";
  role: ModelRole;
  prices: TokenPrices;
  /** Prices for a request with more input tokens than `above`. */
  longContext?: { above: number; prices: TokenPrices; deferredPrices: { input: number; output: number } | null };
  /** Prices for work that can wait. Null when the provider sells no such discount. */
  deferredPrices: { input: number; output: number } | null;
  minCacheTokens: number;
  contextWindow: number;
  /** Claude 4.7 and later count about 30% more tokens for the same text. */
  denseTokenizer?: boolean;
  /** Answers without thinking first, unless asked to. Every other model bills thinking tokens as output. */
  skipsThinking?: boolean;
  priceUrl: string;
  checkedOn: string;
  priceNote?: string;
  /** Shown to anyone still running this model. */
  retiresOn?: string;
  benchmarks?: BenchmarkScores;
}
