import { describe, expect, it } from "vitest";
import { checkDraft, editLine, EMPTY_DRAFT } from "@/lib/draft";
import { optimiseBill, optimiseLine } from "@/lib/engine/optimise";
import { about, headline } from "@/lib/format";
import { readAnything } from "@/lib/intake/simple";
import { SIZES } from "@/lib/sizes";
import { TASKS } from "@/lib/workload";
import { line } from "./helpers";

const bill = (text: string) => {
  const check = checkDraft({ description: text, ...readAnything(text) });
  if (!check.ok) throw new Error(JSON.stringify(check.errors));
  return optimiseBill(check.lines);
};

describe("agents take many steps", () => {
  const task = { task: "agentic", modelId: "claude-opus-5.6", requestsPerMonth: 3_000, inputTokens: 8_600, outputTokens: 180 } as const;
  it("pays for every step", () => {
    const once = optimiseLine(line({ ...task, steps: 1 })).currentCost;
    expect(optimiseLine(line({ ...task, steps: 20 })).currentCost).toBeCloseTo(20 * once, 6);
  });
  it("matches a sum done by hand", () => {
    // A step reads 2,150 new tokens at $4 and 6,450 repeated ones at $0.20, and writes 180 at $20, per million.
    const byHand = (3_000 * 20 * (2_150 * 4 + 6_450 * 0.2 + 180 * 20)) / 1e6;
    expect(optimiseLine(line({ ...task, steps: 20, prefixPercent: 75, alreadyCaching: true })).currentCost).toBeCloseTo(byHand, -1);
  });
  it("keeps the cache warm within a task, even when tasks are rare", () => {
    const rare = { ...task, requestsPerMonth: 5, prefixPercent: 75, alreadyCaching: true };
    const [one, twenty] = [1, 20].map((steps) => optimiseLine(line({ ...rare, steps })).currentCost / steps);
    expect(twenty).toBeLessThan(one);
  });
  it("doesn't compare a whole task with a model's limit for one call", () => {
    const names = optimiseLine(line({ ...task, quality: "good", steps: 30 })).options.map((o) => o.modelId);
    expect(names).toEqual(optimiseLine(line({ ...task, quality: "good", steps: 1 })).options.map((o) => o.modelId));
  });
});

describe("a guessed size", () => {
  it("shows a range that contains the answer", () => {
    const { range, currentMonthly, optimisedMonthly } = bill("claude opus 5.6 bot that applies to 100 jobs per day");
    expect(range!.now[0]).toBeLessThan(currentMonthly);
    expect(range!.now[1]).toBeGreaterThan(currentMonthly);
    expect(range!.enough[0]).toBeLessThanOrEqual(optimisedMonthly);
    expect(range!.enough[1]).toBeGreaterThanOrEqual(optimisedMonthly);
  });
  it("gives no range once the size is known", () => {
    expect(bill("GPT-4o, 1000 tokens in, 200 out, 5000 chats a month").range).toBeUndefined();
    const typed = editLine(EMPTY_DRAFT, "line-1", { requestsPerMonth: 1_000, inputTokens: 500, outputTokens: 50 });
    const check = checkDraft(typed);
    expect(check.ok && optimiseBill(check.lines).range).toBeUndefined();
  });
  it("follows the kind of work, and drops an agent's habits when it stops being one", () => {
    const agent = editLine(EMPTY_DRAFT, "line-1", { task: "agentic" });
    expect(agent.lines[0]).toMatchObject({ steps: 20, prefixPercent: 75, alreadyCaching: true });
    expect(editLine(agent, "line-1", { task: "chat" }).lines[0]).toMatchObject({ steps: 1, prefixPercent: 0, alreadyCaching: false });
  });
  it("is said in round numbers", () => {
    expect([809.4, 1_214, 33.2, 6.09, 0.42].map(about)).toEqual(["$810", "$1,200", "$33", "$6", "$0.42"]);
    expect(headline({ currentMonthly: 3575, optimisedMonthly: 287.57 })).toEqual({ now: "$3,575", enough: "$288", year: "$39,444" });
  });
  it("has a source, or says that it has none", () => {
    for (const task of TASKS) {
      const { basis, low, high, steps, inputTokens } = SIZES[task];
      expect(basis.some((b) => b.url) || basis[0].text.startsWith("Our own estimate")).toBe(true);
      expect(low.steps ?? low.inputTokens).toBeLessThan(low.steps ? steps : inputTokens);
      expect(high.steps ?? high.inputTokens).toBeGreaterThan(high.steps ? steps : inputTokens);
    }
  });
});
