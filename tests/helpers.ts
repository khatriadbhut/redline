import type { WorkloadLine } from "@/lib/workload";

/** A plain line with no caching, batching or waiting, so each test turns on only what it is about. */
export function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "a",
    label: "Test line",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 100_000,
    inputTokens: 2_000,
    outputTokens: 500,
    task: "chat",
    quality: "frontier",
    prefixPercent: 0,
    deferrablePercent: 0,
    alreadyCaching: false,
    alreadyBatching: false,
    ...overrides,
  };
}
