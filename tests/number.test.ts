import { describe, expect, it } from "vitest";
import { readNumber } from "@/components/editor/Fields";

describe("typing a number", () => {
  it.each([
    ["40000", 40_000],
    ["40,000", 40_000],
    ["1,00,000", 100_000],
    ["40k", 40_000],
    ["1.2M", 1_200_000],
    [" 12 ", 12],
  ])("reads %s", (text, value) => expect(readNumber(text)).toBe(value));

  it.each(["", "abc", "-5", "1.2.3", "k", "4e9"])("refuses %s", (text) => expect(readNumber(text)).toBeNull());
});
