import type { BenchmarkScores, Model, TokenPrices } from "./types";

/** The day every price below was read off the provider's own page. */
export const PRICES_CHECKED_ON = "2026-12-23";

const OPENAI = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC = "https://platform.claude.com/docs/en/about-claude/pricing";
const GOOGLE = "https://aistudio.google.com/docs/pricing";
const DEEPSEEK = "https://api-docs.deepseek.com/quick_start/pricing";
const TOGETHER = "https://docs.together.ai/docs/serverless/models";
const GROQ = "https://console.groq.com/docs/models";

const prices = (input: number, output: number, cachedInput: number, cacheWrite = input): TokenPrices => ({
  input,
  output,
  cachedInput,
  cacheWrite,
});

const half = (p: TokenPrices) => ({ input: p.input / 2, output: p.output / 2 });

/** Providers whose batch API is exactly half of the standard rate. */
function halfPriceBatch(p: TokenPrices): Pick<Model, "prices" | "deferredPrices"> {
  return { prices: p, deferredPrices: half(p) };
}

const aa = (slug: string) => `https://artificialanalysis.ai/models/${slug}`;

function scores(
  slug: string,
  effort: string,
  [intelligenceIndex, briefcase, automationBench, frontierCode, nonHallucination, ifBench]: (number | null)[],
  summaryHallucination?: number,
): BenchmarkScores {
  return {
    effort,
    url: aa(slug),
    intelligenceIndex,
    briefcase,
    automationBench,
    frontierCode,
    nonHallucination,
    ifBench,
    ...(summaryHallucination === undefined ? {} : { summaryHallucination }),
  };
}

/**
 * DeepSeek charges double in peak hours: 01:00-04:00 and 06:00-10:00 UTC, Monday to Friday.
 * That is 35 of the 168 hours in a week. Traffic spread evenly over the week pays this blend.
 */
export const DEEPSEEK_PEAK_SHARE = 35 / 168;
const blend = (offPeak: number) => offPeak * (1 + DEEPSEEK_PEAK_SHARE);

function deepseek(input: number, output: number, cached: number): Pick<Model, "prices" | "deferredPrices"> {
  return {
    prices: prices(blend(input), blend(output), blend(cached)),
    deferredPrices: { input, output },
  };
}

const checked = { checkedOn: PRICES_CHECKED_ON } as const;

const openaiCurrent = { provider: "openai", status: "current", minCacheTokens: 1024, contextWindow: 1_050_000, priceUrl: OPENAI, ...checked } as const;
const claude = { provider: "anthropic", minCacheTokens: 512, contextWindow: 1_000_000, priceUrl: ANTHROPIC, ...checked } as const;
const gemini4 = { provider: "google", status: "current", minCacheTokens: 4096, contextWindow: 1_000_000, priceUrl: GOOGLE, priceNote: "Cache writes use the 1.25x rate that starts on 12 Jan 2027; they are free until then.", ...checked } as const;
const mistral = { provider: "mistral", status: "current", minCacheTokens: 64, ...checked } as const;
const together = { provider: "together", status: "current", minCacheTokens: 1024, deferredPrices: null, contextWindow: 1_048_576, priceUrl: TOGETHER, ...checked } as const;

function openaiLong(p: TokenPrices): Model["longContext"] {
  const long = { input: p.input * 2, output: p.output * 1.5, cachedInput: p.cachedInput * 2, cacheWrite: p.cacheWrite * 2 };
  return { above: 272_000, prices: long, deferredPrices: half(long) };
}

const ASTRA = prices(8, 40, 0.4, 10);
const SOL = prices(2, 10, 0.1, 2.5);
const TERRA = prices(1, 5, 0.05, 1.25);
const LUNA = prices(0.1, 0.5, 0.01, 0.125);
const HAIKU_LONG = prices(0.5, 2.5, 0.05, 0.625);
const GEMINI_31_LONG = prices(4, 18, 0.4);

export const MODELS: readonly Model[] = [
  // OpenAI
  { id: "gpt-6.3-astra", name: "GPT-6.3 Astra", role: "flagship", ...openaiCurrent, ...halfPriceBatch(ASTRA), longContext: openaiLong(ASTRA),
    benchmarks: scores("gpt-6-3-astra", "medium", [53.7, 1486, 0.713, 0.448, 0.5, null]) },
  { id: "gpt-6.2-sol", name: "GPT-6.2 Sol", role: "mid", ...openaiCurrent, ...halfPriceBatch(SOL), longContext: openaiLong(SOL),
    benchmarks: scores("gpt-6-2-sol", "medium", [47.9, 1491, 0.647, 0.414, 0.389, null]) },
  { id: "gpt-6.1-terra", name: "GPT-6.1 Terra", role: "mid", ...openaiCurrent, ...halfPriceBatch(TERRA), longContext: openaiLong(TERRA),
    benchmarks: scores("gpt-6-1-terra", "medium", [33.7, 1193, 0.568, 0.345, 0.604, null]) },
  { id: "gpt-6-luna", name: "GPT-6 Luna", role: "small", ...openaiCurrent, ...halfPriceBatch(LUNA), longContext: openaiLong(LUNA),
    benchmarks: scores("gpt-6-luna", "medium", [16.3, 1096, 0.354, 0.128, 0.147, null]) },

  // Anthropic
  { id: "claude-opus-5.6", name: "Claude Opus 5.6", status: "current", role: "flagship", ...claude, ...halfPriceBatch(prices(4, 20, 0.2, 5)), denseTokenizer: true,
    benchmarks: scores("claude-opus-5-6", "medium", [58.9, 1646, 0.821, 0.529, 0.648, null]) },
  { id: "claude-fable-5.2", name: "Claude Fable 5.2", status: "current", role: "flagship", ...claude, ...halfPriceBatch(prices(8, 40, 0.2, 10)), denseTokenizer: true,
    benchmarks: scores("claude-fable-5-2", "medium", [53.5, 1615, 0.634, 0.413, 0.415, null]) },
  { id: "claude-sonnet-5.6", name: "Claude Sonnet 5.6", status: "current", role: "mid", ...claude, ...halfPriceBatch(prices(2, 10, 0.1, 2.5)), denseTokenizer: true,
    benchmarks: scores("claude-sonnet-5-6", "medium", [49.1, 1496, 0.741, 0.482, 0.573, null]) },
  { id: "claude-haiku-5.5", name: "Claude Haiku 5.5", status: "current", role: "small", ...claude, ...halfPriceBatch(prices(0.1, 0.5, 0.01, 0.125)), denseTokenizer: true,
    longContext: { above: 100_000, prices: HAIKU_LONG, deferredPrices: half(HAIKU_LONG) },
    benchmarks: scores("claude-haiku-5-5", "medium", [22.1, 1361, 0.282, 0.161, 0.596, null]) },

  // Google
  { id: "gemini-4-carbon", name: "Gemini Carbon", role: "flagship", ...gemini4, ...halfPriceBatch(prices(4, 20, 0.2, 5)),
    benchmarks: scores("gemini-4-carbon", "medium", [53.5, 1602, 0.767, 0.395, 0.958, null]) },
  { id: "gemini-4-neon", name: "Gemini Neon", role: "mid", ...gemini4, ...halfPriceBatch(prices(3, 15, 0.15, 3.75)),
    benchmarks: scores("gemini-4-neon", "medium", [50.5, 1514, 0.784, 0.369, 0.838, null]) },
  { id: "gemini-helium", name: "Gemini Helium", role: "mid", ...gemini4, ...halfPriceBatch(prices(1.5, 7.5, 0.075, 1.875)),
    benchmarks: scores("gemini-helium", "medium", [39.9, 1518, 0.698, 0.238, 0.801, null]) },
  { id: "gemini-3.5-flash-lite", name: "Gemini 3.5 Flash-Lite", skipsThinking: true, provider: "google", status: "current", role: "small", ...halfPriceBatch(prices(0.3, 2.5, 0.03)),
    minCacheTokens: 4096, contextWindow: 1_048_576, priceUrl: GOOGLE, ...checked,
    benchmarks: scores("gemini-3-5-flash-lite", "default", [null, 659, 0.341, 0.06, 0.733, null]) },

  // Mistral
  { id: "mistral-large-4", name: "Mistral Large 4", role: "flagship", ...mistral, ...halfPriceBatch(prices(0.7, 2.1, 0.07)), contextWindow: 1_000_000,
    priceUrl: "https://docs.mistral.ai/models/mistral-large-4-0",
    priceNote: "Mistral's pricing FAQ still quotes $0.5 / $1.5 for “Mistral Large”; we use the Large 4 model card.",
    benchmarks: scores("mistral-large-4", "medium", [null, 1186, 0.435, 0.133, 0.752, null]) },
  { id: "mistral-small-4", name: "Mistral Small 4", role: "mid", ...mistral, ...halfPriceBatch(prices(0.15, 0.6, 0.015)), contextWindow: 256_000,
    priceUrl: "https://docs.mistral.ai/models/mistral-small-4-0-26-03",
    priceNote: "The model card lists no cached price, so the documented default applies: 10% of input.",
    benchmarks: scores("mistral-small-4", "reasoning on", [null, 250, 0.006, 0, 0.334, 0.482], 0.095) },
  { id: "ministral-3-8b", name: "Ministral 3 8B", skipsThinking: true, role: "small", ...mistral, ...halfPriceBatch(prices(0.15, 0.15, 0.015)), contextWindow: 256_000,
    priceUrl: "https://docs.mistral.ai/models/ministral-3-8b-25-12",
    priceNote: "The model card lists no cached price, so the documented default applies: 10% of input.",
    benchmarks: scores("ministral-3-8b", "default", [null, 88, null, null, null, 0.291], 0.217) },

  // DeepSeek
  { id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", provider: "deepseek", status: "current", role: "flagship", ...deepseek(0.66, 1.98, 0.022),
    minCacheTokens: 1024, contextWindow: 1_000_000, priceUrl: DEEPSEEK, ...checked,
    priceNote: "Off-peak $0.66 / $1.98, peak $1.32 / $3.96. Shown as the average for traffic spread evenly over the week.",
    benchmarks: scores("deepseek-v4-pro", "high", [null, 1147, 0.39, 0.167, 0.059, null], 0.086) },
  { id: "deepseek-v4.1-flash", name: "DeepSeek V4.1 Flash", provider: "deepseek", status: "current", role: "small", ...deepseek(0.15, 0.6, 0.003),
    minCacheTokens: 1024, contextWindow: 1_000_000, priceUrl: DEEPSEEK, ...checked,
    priceNote: "Off-peak $0.15 / $0.60, peak $0.30 / $1.20. Shown as the average for traffic spread evenly over the week.",
    benchmarks: scores("deepseek-v4-1-flash", "high", [37.4, 1621, 0.744, 0.269, 0.403, null], 0.042) },

  // Together AI (open-weight models)
  { id: "together-kimi-k3.1-pro", name: "Kimi K3.1 Pro", role: "flagship", ...together, prices: prices(2, 10, 0.2),
    benchmarks: scores("kimi-k3-1-pro", "max", [43.1, 1663, 0.732, 0.255, 0.627, null]) },
  { id: "together-muse-spark-open", name: "Muse Spark Open (Meta)", role: "mid", ...together, prices: prices(1.25, 4.25, 0.15),
    benchmarks: scores("muse-spark-open", "xhigh", [null, 1283, 0.413, 0.076, 0.72, null]) },
  { id: "together-glm-5.3-flash", name: "GLM-5.3 Flash", role: "small", ...together, prices: prices(0.15, 0.5, 0.03),
    benchmarks: scores("glm-5-3-flash", "max", [25.9, 1444, 0.54, 0.172, 0.617, null], 0.085) },
  { id: "together-minimax-m3.1-flash", name: "MiniMax M3.1 Flash", role: "small", ...together, prices: prices(0.15, 0.6, 0.015),
    benchmarks: scores("minimax-m3-1-flash", "default", [null, 1471, 0.673, 0.208, 0.063, null], 0.11) },

  // Groq (open-weight models)
  { id: "groq-gpt-oss-120b", name: "gpt-oss-120b", provider: "groq", status: "current", role: "flagship", ...halfPriceBatch(prices(0.33, 0.71, 0.17)),
    minCacheTokens: 1024, contextWindow: 131_072, priceUrl: GROQ, ...checked,
    benchmarks: scores("gpt-oss-120b", "high", [null, 0, 0, 0, 0.131, 0.69]) },
  { id: "groq-gpt-oss-20b", name: "gpt-oss-20b", provider: "groq", status: "current", role: "small", ...halfPriceBatch(prices(0.17, 0.36, 0.09)),
    minCacheTokens: 1024, contextWindow: 131_072, priceUrl: GROQ, ...checked,
    benchmarks: scores("gpt-oss-20b", "high", [null, 0, null, null, null, 0.651]) },

  // Older models people still run. They can be a starting point, never a recommendation.
  { id: "gpt-4o", name: "GPT-4o", skipsThinking: true, provider: "openai", status: "legacy", role: "flagship", ...halfPriceBatch(prices(2.5, 10, 1.25)), minCacheTokens: 1024, contextWindow: 128_000, priceUrl: "https://developers.openai.com/api/docs/models/gpt-4o", ...checked, retiresOn: "2027-01-14" },
  { id: "gpt-4o-mini", name: "GPT-4o mini", skipsThinking: true, provider: "openai", status: "legacy", role: "small", ...halfPriceBatch(prices(0.15, 0.6, 0.075)), minCacheTokens: 1024, contextWindow: 128_000, priceUrl: "https://developers.openai.com/api/docs/models/gpt-4o-mini", ...checked, retiresOn: "2027-01-14" },
  { id: "gpt-4.1", name: "GPT-4.1", skipsThinking: true, provider: "openai", status: "legacy", role: "flagship", ...halfPriceBatch(prices(2, 8, 0.5)), minCacheTokens: 1024, contextWindow: 1_047_576, priceUrl: "https://developers.openai.com/api/docs/models/gpt-4.1", ...checked, retiresOn: "2027-01-14" },
  { id: "gpt-5.4", name: "GPT-5.4", provider: "openai", status: "legacy", role: "flagship", ...halfPriceBatch(prices(2.5, 15, 0.25)), minCacheTokens: 1024, contextWindow: 1_050_000, longContext: openaiLong(prices(2.5, 15, 0.25)), priceUrl: "https://developers.openai.com/api/docs/models/gpt-5.4", ...checked },
  { id: "gpt-5.5", name: "GPT-5.5", provider: "openai", status: "legacy", role: "flagship", ...halfPriceBatch(prices(5, 30, 0.5)), minCacheTokens: 1024, contextWindow: 1_050_000, longContext: openaiLong(prices(5, 30, 0.5)), priceUrl: "https://developers.openai.com/api/docs/models/gpt-5.5", ...checked },
  { id: "claude-opus-4.8", name: "Claude Opus 4.8", status: "legacy", role: "flagship", ...claude, ...halfPriceBatch(prices(5, 25, 0.5, 6.25)), minCacheTokens: 1024, denseTokenizer: true },
  { id: "claude-sonnet-4.6", name: "Claude Sonnet 4.6", status: "legacy", role: "mid", ...claude, ...halfPriceBatch(prices(3, 15, 0.3, 3.75)), minCacheTokens: 1024 },
  { id: "claude-haiku-4.5", name: "Claude Haiku 4.5", status: "legacy", role: "small", ...claude, ...halfPriceBatch(prices(1, 5, 0.1, 1.25)), minCacheTokens: 4096, contextWindow: 200_000 },
  { id: "gemini-3.1-pro", name: "Gemini 3.1 Pro", provider: "google", status: "legacy", role: "flagship", ...halfPriceBatch(prices(2, 12, 0.2)), longContext: { above: 200_000, prices: GEMINI_31_LONG, deferredPrices: half(GEMINI_31_LONG) }, minCacheTokens: 4096, contextWindow: 1_048_576, priceUrl: GOOGLE, ...checked },
];

const byId = new Map(MODELS.map((m) => [m.id, m]));

export const MODEL_IDS = MODELS.map((m) => m.id) as [string, ...string[]];

export function getModel(id: string): Model {
  const model = byId.get(id);
  if (!model) throw new Error(`Unknown model: ${id}`);
  return model;
}
