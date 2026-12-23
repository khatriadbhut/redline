import { dollars, yearlySaving } from "@/lib/format";
import { poster, POSTER_SIZE } from "@/lib/server/poster";
import { getReport } from "@/lib/server/reports";

export const alt = "An LLM bill with a red line through the old total and the new one below it";
export const size = POSTER_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const report = await getReport((await params).slug);
  if (!report) return poster({ was: "Redline", words: "See what your LLM bill should be" });
  const was = dollars(report.currentMonthly);
  if (report.verdict === "efficient") return poster({ was, words: "a month for LLMs, and nothing to cut" });
  return poster({ was, now: dollars(report.optimisedMonthly), words: `a month. ${yearlySaving(report)} less a year.` });
}
