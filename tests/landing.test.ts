import { describe, expect, it } from "vitest";
import { optimiseLine } from "@/lib/engine/optimise";
import { fieldFor } from "@/lib/field";
import { replies } from "@/lib/replies";
import { DEMO_JOBS } from "@/lib/sample";

describe("the two replies", () => {
  it("cost what the page says, 51 times apart", () => {
    const [cheap, dear] = replies();
    expect(cheap.monthly).toBeCloseTo(3.34, 2);
    expect(dear.monthly).toBeCloseTo(171.2, 2);
    expect(Math.round(dear.monthly / cheap.monthly)).toBe(51);
  });
});

describe("every model priced for one job", () => {
  it.each(DEMO_JOBS)("$tab: the black bar is the cheapest that passes, and matches the bill", (demo) => {
    const field = fieldFor(demo);
    const bill = optimiseLine(demo.line);
    const pick = field.entries.find((e) => e.id === field.pick)!;
    expect(pick.monthly).toBe(bill.optimisedCost);
    expect(field.entries.find((e) => e.id === field.now)!.monthly).toBe(field.now === field.pick ? bill.optimisedCost : bill.currentCost);
    expect(pick.passes).toBe(true);
    for (const e of field.entries) if (e.passes) expect(e.monthly).toBeGreaterThanOrEqual(pick.monthly - 0.01);
  });
});
