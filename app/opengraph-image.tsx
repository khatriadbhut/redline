import { optimiseBill } from "@/lib/engine/optimise";
import { dollars } from "@/lib/format";
import { SAMPLE_LINES } from "@/lib/sample";
import { poster, POSTER_SIZE } from "@/lib/server/poster";

export const alt = "$3,575 with a red line through it, and $288 below. See what your LLM bill should be.";
export const size = POSTER_SIZE;
export const contentType = "image/png";

export default function Image() {
  const sample = optimiseBill(SAMPLE_LINES);
  return poster({ was: dollars(sample.currentMonthly), now: dollars(sample.optimisedMonthly), words: "See what your LLM bill should be" });
}
