import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page } from "@/components/Chrome";
import { BillView } from "@/components/bill/BillView";
import { ShareLink } from "@/components/bill/Share";
import { dollars, yearlySaving } from "@/lib/format";
import { siteUrl } from "@/lib/server/http";
import { getReport } from "@/lib/server/reports";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const report = await getReport((await params).slug);
  if (!report) return { title: "Report not found" };
  const title =
    report.verdict === "efficient"
      ? `A ${dollars(report.currentMonthly)} LLM bill with nothing to cut`
      : `${yearlySaving(report)} a year off an LLM bill`;
  const description = `${dollars(report.currentMonthly)} a month today, ${dollars(report.optimisedMonthly)} after the changes. See the sums, then check your own.`;
  // Unlisted: anyone with the link can read it, but search engines are asked not to collect them.
  return { title, description, robots: { index: false }, openGraph: { title, description }, twitter: { card: "summary_large_image", title, description } };
}

export default async function ReportPage({ params }: Props) {
  const { slug } = await params;
  const report = await getReport(slug);
  if (!report) notFound();
  return (
    <Page>
      <BillView
        result={report}
        actions={
          <div className="share">
            <div className="go">
              <Link className="button" href="/start">Check my own bill</Link>
            </div>
            <p className="small">Someone shared this one with you. Yours takes about a minute.</p>
          </div>
        }
        ending={
          <section className="band offer loud">
            <div>
              <h2>What should yours be?</h2>
              <p>Describe the models you run. It&rsquo;s free, and there&rsquo;s no login.</p>
              <div className="go"><Link className="button" href="/start">Check my own bill</Link></div>
            </div>
            <div className="share">
              <p>Pass this one on. The link shows the sums, and not who made them.</p>
              <ShareLink url={`${siteUrl()}/r/${slug}`} result={report} />
            </div>
          </section>
        }
      />
    </Page>
  );
}
