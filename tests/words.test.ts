import { describe, expect, it } from "vitest";
import { optimiseBill, optimiseLine } from "@/lib/engine/optimise";
import { SAMPLE_LINES } from "@/lib/sample";
import { cheaperBy, comparison, overkillPercent, shortAdvice } from "@/lib/words";

describe("plain words for a price change", () => {
  it.each([
    [1600, 263.2, "a sixth of the price"],
    [1200, 7.5, "160 times cheaper"],
    [100, 50, "half the price"],
    [100, 65, "35% cheaper"],
    [100, 10, "a tenth of the price"],
    [100, 100, "the same price"],
    [0, 0, "the same price"],
  ])("%d to %d is %s", (was, now, words) => expect(cheaperBy(was, now)).toBe(words));
});

describe("the headline percent", () => {
  it("matches the example bill", () => {
    const bill = optimiseBill(SAMPLE_LINES);
    expect(overkillPercent(bill.currentMonthly, bill.optimisedMonthly)).toBe(92);
  });
  it("never says all of a bill is waste while something is left to pay", () => expect(overkillPercent(10_000, 1)).toBe(99));
  it("copes with an empty bill and a bill that can't shrink", () => {
    expect(overkillPercent(0, 0)).toBe(0);
    expect(overkillPercent(50, 50)).toBe(0);
  });
});

describe("the side-by-side comparison", () => {
  it("shows scores out of 100 and the score that is enough", () => {
    const [score, company] = comparison(optimiseLine(SAMPLE_LINES[2]));
    expect(score).toMatchObject({ label: "Test score", hint: "38 is enough for this job", now: "65", next: "60" });
    expect(company).toMatchObject({ now: "Anthropic", next: "Anthropic", hint: "a small change in your code" });
  });
  it("only suggests a model whose score clears the bar it shows", () => {
    for (const line of SAMPLE_LINES) {
      const [score] = comparison(optimiseLine(line));
      const number = (text: string) => Number(text.replace(/[^\d]/g, ""));
      expect(number(score.next)).toBeGreaterThanOrEqual(number(score.hint));
    }
  });
  it("has nothing to compare when the advice is to stay", () => {
    const row = optimiseLine({ ...SAMPLE_LINES[1], modelId: "gpt-6-luna", deferrablePercent: 0, prefixPercent: 0 });
    expect(comparison(row)).toEqual([]);
    expect(shortAdvice(row)).toBe("Leave it on GPT-6 Luna");
  });
});
