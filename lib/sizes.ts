import type { Task, WorkloadLine } from "./workload";

/**
 * How big a job is when the person doesn't say. Each figure comes from measured use where any has been published.
 * Checked on 24 December 2026. The working is in RESEARCH.md.
 */
export interface Size {
  /** Model calls for one piece of work. Only agents make more than one. */
  steps: number;
  /** Tokens for each call. */
  inputTokens: number;
  outputTokens: number;
  prefixPercent: number;
  alreadyCaching: boolean;
  /** The two ends of what has been measured. They change only what differs. */
  low: Partial<Pick<Size, "steps" | "inputTokens" | "outputTokens">>;
  high: Partial<Pick<Size, "steps" | "inputTokens" | "outputTokens">>;
  /** Where it comes from, as text and links. */
  basis: { text: string; url?: string }[];
}

const MOONCAKE = "https://github.com/kvcache-ai/Mooncake/tree/main/FAST25-release";
const AZURE = "https://github.com/Azure/AzurePublicDataset/blob/master/AzureLLMInferenceDataset2023.md";
const OPENROUTER = "https://openrouter.ai/state-of-ai/2026";
const one = { steps: 1, prefixPercent: 0, alreadyCaching: false };

export const SIZES: Record<Task, Size> = {
  chat: {
    ...one, inputTokens: 3_000, outputTokens: 350,
    low: { inputTokens: 1_000, outputTokens: 130 }, high: { inputTokens: 7_000, outputTokens: 350 },
    basis: [{ text: "OpenRouter’s average for people’s requests", url: OPENROUTER }, { text: ", with " }, { text: "Azure", url: AZURE }, { text: " and " }, { text: "Mooncake", url: MOONCAKE }, { text: " chat records as the low and high ends." }],
  },
  classification: {
    ...one, inputTokens: 600, outputTokens: 30,
    low: { inputTokens: 300 }, high: { inputTokens: 1_200 },
    basis: [{ text: "Our own estimate. We found no published measurements for this kind of work." }],
  },
  summarisation: {
    ...one, inputTokens: 3_000, outputTokens: 150,
    low: { inputTokens: 800, outputTokens: 60 }, high: { inputTokens: 6_000, outputTokens: 300 },
    basis: [{ text: "6,892 meeting segments", url: "https://aclanthology.org/2023.acl-long.906/" }, { text: ", which averaged 2,892 tokens. News stories are shorter and whole meetings longer." }],
  },
  code: {
    ...one, inputTokens: 4_000, outputTokens: 800,
    low: { inputTokens: 1_500 }, high: { inputTokens: 20_000 },
    basis: [{ text: "Our own estimate, between " }, { text: "Azure’s code completions", url: AZURE }, { text: " and the 20,000 tokens " }, { text: "OpenRouter", url: "https://arxiv.org/abs/2601.10088" }, { text: " often sees." }],
  },
  rag: {
    ...one, inputTokens: 3_500, outputTokens: 350,
    low: { inputTokens: 2_300, outputTokens: 190 }, high: { inputTokens: 4_800, outputTokens: 480 },
    basis: [{ text: "34,987 real questions", url: "https://github.com/flashserve/RAGPulse" }, { text: " to a university’s document service." }],
  },
  agentic: {
    steps: 20, inputTokens: 8_600, outputTokens: 180, prefixPercent: 75, alreadyCaching: true,
    low: { steps: 10 }, high: { steps: 30 },
    basis: [{ text: "23,608 real agent requests", url: MOONCAKE }, { text: " for the size of a step. For the number of steps, " }, { text: "one shopping agent", url: "https://arxiv.org/abs/2511.19477" }, { text: " and " }, { text: "tests on websites", url: "https://arxiv.org/abs/2602.12276" }, { text: "." }],
  },
};

/** The same bill at one end of what has been measured. Lines whose size was given stay as they are. */
export const atEnd = (lines: WorkloadLine[], end: "low" | "high"): WorkloadLine[] => lines.map((line) => (line.sizeGuessed ? { ...line, ...SIZES[line.task][end] } : line));
