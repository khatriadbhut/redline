import { describe, expect, it } from "vitest";
import { newlyWorthTelling } from "@/lib/alerts";
import { optimiseBill } from "@/lib/engine/optimise";
import { line } from "./helpers";

describe("price alerts", () => {
  const lines = [line()];
  const { monthlySavings } = optimiseBill(lines);

  it("stays quiet when nothing changed", () => expect(newlyWorthTelling(lines, monthlySavings)).toBeNull());
  it("stays quiet for a few dollars", () => expect(newlyWorthTelling(lines, monthlySavings - 5)).toBeNull());
  it("speaks up when a real saving appears", () => expect(newlyWorthTelling(lines, 0)?.monthlySavings).toBe(monthlySavings));
});
