import { describe, expect, it } from "vitest";
import { type Case, score } from "@/evals/run";

const testCase: Case = {
  id: "x",
  why: "",
  input: "40k chats a month",
  lines: [{ match: "bot", expect: { requestsPerMonth: 40_000, inputTokens: { min: 100, max: 200 } }, stated: ["requestsPerMonth"], inferred: ["inputTokens"] }],
};
const raw = (overrides = {}) =>
  JSON.stringify({ lines: [{ label: "Bot", modelId: "gpt-4o", requestsPerMonth: 40_000, inputTokens: 150, outputTokens: 10, task: "chat", quality: "good", prefixPercent: 0, deferrablePercent: 0, alreadyCaching: false, alreadyBatching: false, stated: [{ field: "requestsPerMonth", quote: "40k chats a month" }], ...overrides }] });

describe("the eval scorer", () => {
  it("passes a right answer", () => expect(score(testCase, raw()).misses).toEqual([]));
  it("fails a wrong number, a wrong range and a missing quote", () => {
    expect(score(testCase, raw({ requestsPerMonth: 1_200_000, inputTokens: 5_000, stated: [] })).misses).toHaveLength(3);
  });
  it("fails a rejected reply", () => expect(score(testCase, "nonsense").misses).toHaveLength(1));
});
