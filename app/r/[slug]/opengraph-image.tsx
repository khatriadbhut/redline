import { dollars } from "@/lib/format";
import { poster, POSTER_SIZE } from "@/lib/server/poster";
import { getReport } from "@/lib/server/reports";

export const alt = "A dial showing how much of an AI bill is needed, in black, and how much is extra, in orange";
export const size = POSTER_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const report = await getReport((await params).slug);
  if (!report) return poster({ share: 0.08, big: "Overkill", words: "Is your AI stronger than the job needs?" });
  const share = report.currentMonthly > 0 ? report.optimisedMonthly / report.currentMonthly : 1;
  if (report.verdict === "efficient") return poster({ share, big: dollars(report.currentMonthly), words: "a month, and nothing to cut" });
  return poster({ share, big: dollars(report.optimisedMonthly), words: `is enough, not ${dollars(report.currentMonthly)}` });
}
