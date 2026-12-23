import { optimiseBill } from "@/lib/engine/optimise";
import { dollars } from "@/lib/format";
import { SAMPLE_LINES } from "@/lib/sample";
import { poster, POSTER_SIZE } from "@/lib/server/poster";

export const alt = "A dial for one month. A small black part is marked $288 is enough, and the rest is orange.";
export const size = POSTER_SIZE;
export const contentType = "image/png";

export default function Image() {
  const { currentMonthly, optimisedMonthly } = optimiseBill(SAMPLE_LINES);
  return poster({ share: optimisedMonthly / currentMonthly, big: dollars(optimisedMonthly), words: `is enough, not ${dollars(currentMonthly)}` });
}
