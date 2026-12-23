import type { WorkloadLine } from "./workload";

/** The marked-up example on the landing page. Made-up company, real prices. */
export const SAMPLE_LINES: WorkloadLine[] = [
  { id: "sample-1", label: "Support bot", modelId: "gpt-6.3-astra", requestsPerMonth: 40_000, inputTokens: 3_000, outputTokens: 400, task: "chat", quality: "frontier", prefixPercent: 60, deferrablePercent: 0, alreadyCaching: false, alreadyBatching: false },
  { id: "sample-2", label: "Nightly ticket tags", modelId: "gpt-6.3-astra", requestsPerMonth: 200_000, inputTokens: 600, outputTokens: 30, task: "classification", quality: "cheapest", prefixPercent: 50, deferrablePercent: 100, alreadyCaching: false, alreadyBatching: false },
  { id: "sample-3", label: "Help-centre answers", modelId: "claude-opus-5.6", requestsPerMonth: 25_000, inputTokens: 6_000, outputTokens: 350, task: "rag", quality: "good", prefixPercent: 20, deferrablePercent: 0, alreadyCaching: false, alreadyBatching: false },
];

export const EXAMPLE_DESCRIPTION =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";
