import { dollars } from "./format";

const DAYS = 30;

const ordinal = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;

export interface Moment {
  day: string;
  spent: string;
  /** What to say about this day: how much was wasted, or that nothing was. */
  verdict: string;
}

/** Where a bill stands part of the way through a month, if it is spent evenly. `run` goes from 0 to 1. */
export function moment(run: number, monthly: number, needed: number): Moment {
  const part = Math.min(1, Math.max(0, run));
  const extra = part * monthly - needed;
  return {
    day: ordinal(Math.min(DAYS, Math.max(1, Math.ceil(part * DAYS - 1e-6)))),
    spent: dollars(part * monthly),
    verdict: extra >= 0.5 ? `${dollars(extra)} is overkill` : "Nothing wasted yet",
  };
}
