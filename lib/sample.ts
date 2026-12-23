import { optimiseLine } from "./engine/optimise";
import type { WorkloadLine } from "./workload";

const base = { alreadyCaching: false, alreadyBatching: false } as const;

/** The bill in the hero. A made-up company at real prices. */
export const SAMPLE_LINES: WorkloadLine[] = [
  { ...base, id: "line-1", label: "Support bot", modelId: "gpt-6.3-astra", requestsPerMonth: 40_000, inputTokens: 3_000, outputTokens: 400, task: "chat", quality: "frontier", prefixPercent: 60, deferrablePercent: 0 },
  { ...base, id: "line-2", label: "Nightly ticket tags", modelId: "gpt-6.3-astra", requestsPerMonth: 200_000, inputTokens: 600, outputTokens: 30, task: "classification", quality: "cheapest", prefixPercent: 50, deferrablePercent: 100 },
  { ...base, id: "line-3", label: "Help-centre answers", modelId: "claude-opus-5.6", requestsPerMonth: 25_000, inputTokens: 6_000, outputTokens: 350, task: "rag", quality: "good", prefixPercent: 20, deferrablePercent: 0 },
];

/** Jobs a visitor can flip through on the landing page. */
const DEMO_JOBS: { tab: string; sentence: string; line: WorkloadLine }[] = [
  { tab: "Tagging tickets", sentence: "Tagging 200,000 support tickets a month", line: { ...SAMPLE_LINES[1], id: "tags", modelId: "gpt-4o", inputTokens: 600 } },
  { tab: "Support chat", sentence: "Answering 40,000 support chats a month", line: { ...SAMPLE_LINES[0], id: "chat", modelId: "claude-opus-5.6", quality: "good" } },
  { tab: "Reviewing code", sentence: "Reviewing 20,000 pull requests a month", line: { ...base, id: "code", label: "Code review", modelId: "claude-opus-5.6", requestsPerMonth: 20_000, inputTokens: 12_000, outputTokens: 900, task: "code", quality: "frontier", prefixPercent: 40, deferrablePercent: 0 } },
  { tab: "Already lean", sentence: "Sorting 100,000 emails a month", line: { ...base, id: "lean", label: "Email sorting", modelId: "gpt-6-luna", requestsPerMonth: 100_000, inputTokens: 500, outputTokens: 20, task: "classification", quality: "cheapest", prefixPercent: 0, deferrablePercent: 0 } },
];

export const demoJobs = () =>
  DEMO_JOBS.map(({ tab, sentence, line }) => {
    const { currentCost, optimisedCost, recommendedModelId, usesBatch, usesCaching } = optimiseLine(line);
    const discounts = [usesBatch && "batch pricing", usesCaching && "prompt caching"].filter(Boolean).join(" and ");
    return { tab, sentence, modelId: line.modelId, recommendedModelId, currentCost, optimisedCost, discounts };
  });

export const EXAMPLES = [
  { label: "Support bot and tagging", text: "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets." },
  { label: "Coding agent", text: "A coding agent on Claude Opus 5.6 for 30 engineers, roughly 60 runs each a day, about 20k tokens in and 1,500 out per call. It has to be the best model." },
  { label: "Document search", text: "Customers ask questions about their contracts, around 2,000 a day on Gemini Neon. Each one sends about 5 pages of context. Cheapest that works is fine." },
];
