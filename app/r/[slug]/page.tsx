import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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
  const description = `${dollars(report.currentMonthly)} a month today, ${dollars(report.optimisedMonthly)} after the changes. See each line, then mark up your own bill.`;
  // Unlisted: anyone with the link can read it, but search engines are asked not to collect them.
  return { title, description, robots: { index: false }, openGraph: { title, description }, twitter: { card: "summary_large_image", title, description } };
}

export default async function ReportPage({ params }: Props) {
  const { slug } = await params;
  const report = await getReport(slug);
  if (!report) notFound();
  return (
    <BillView
      result={report}
      actions={
        <div className="share">
          <div className="actions">
            <Link className="button" href="/">Mark up your own bill</Link>
            <span className="soft">Someone shared this one with you. It takes about a minute.</span>
          </div>
        </div>
      }
      ending={
        <section className="block two meterline">
          <div>
            <h2>What would yours look like?</h2>
            <p>Describe the models you run in a sentence or two. You&rsquo;ll see your own bill marked up like this one, free and without a login.</p>
            <p><Link className="button" href="/">Mark up your own bill</Link></p>
          </div>
          <div>
            <p>Pass this one on. The link shows models, volumes and savings, and not who made it.</p>
            <ShareLink url={`${siteUrl()}/r/${slug}`} result={report} />
          </div>
        </section>
      }
    />
  );
}
