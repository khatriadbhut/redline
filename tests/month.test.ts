import { describe, expect, it } from "vitest";
import { moment } from "@/lib/month";

const at = (day: number) => moment(day / 30, 3575, 287.57);

describe("a point in the month on the landing dial", () => {
  it("wastes nothing until the needed amount is spent", () => {
    expect(at(1)).toEqual({ day: "1st", spent: "$119", verdict: "Nothing wasted yet" });
    expect(at(2).verdict).toBe("Nothing wasted yet");
    expect(at(3)).toEqual({ day: "3rd", spent: "$358", verdict: "$70 is overkill" });
  });
  it("ends on the figures in the example", () => expect(at(30)).toEqual({ day: "30th", spent: "$3,575", verdict: "$3,287 is overkill" }));
  it("names the days properly and stays inside the month", () => {
    expect([2, 11, 12, 13, 21, 22, 23].map((d) => at(d).day)).toEqual(["2nd", "11th", "12th", "13th", "21st", "22nd", "23rd"]);
    expect(at(-4).day).toBe("1st");
    expect(at(99).day).toBe("30th");
  });
});
