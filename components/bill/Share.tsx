"use client";

import Link from "next/link";
import { useState } from "react";
import type { BillResult } from "@/lib/engine/types";
import { dollars } from "@/lib/format";
import { overkillPercent } from "@/lib/words";
import { publishBill } from "./actions";

const reportUrl = (slug: string) => `${window.location.origin}/r/${slug}`;

export function ShareLink({ url, result }: { url: string; result: BillResult }) {
  const [copied, setCopied] = useState(false);
  const post =
    result.verdict === "efficient"
      ? "Overkill checked our AI bill and found nothing worth changing."
      : `${overkillPercent(result.currentMonthly, result.optimisedMonthly)}% of our AI bill is overkill. We pay ${dollars(result.currentMonthly)} a month and ${dollars(result.optimisedMonthly)} is enough.`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <div className="copyline">
        <input readOnly value={url} aria-label="Link to this bill" onFocus={(e) => e.currentTarget.select()} />
        <button type="button" className="button" onClick={copy}>{copied ? "Copied" : "Copy"}</button>
      </div>
      <p className="sr-only" role="status">{copied ? "Link copied" : ""}</p>
      <p className="small">
        <a href={`https://x.com/intent/post?text=${encodeURIComponent(post)}&url=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer">
          Post it on X
        </a>
      </p>
    </>
  );
}

export function Share({ result }: { result: BillResult }) {
  const [slug, setSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function publish() {
    setBusy(true);
    setError(null);
    const reply = await publishBill(result.lines.map((l) => l.line));
    if (reply.ok) setSlug(reply.slug);
    else setError(reply.message);
    setBusy(false);
  }

  if (slug) {
    return (
      <div className="share">
        <ShareLink url={reportUrl(slug)} result={result} />
      </div>
    );
  }
  return (
    <div className="share">
      <div className="go">
        <button type="button" className="button" onClick={publish} disabled={busy}>{busy ? "Making the link" : "Share this bill"}</button>
        <Link className="quiet" href="/review">Change the numbers</Link>
      </div>
      <p className="small">Sharing shows your job names, models, volumes and savings. Never your email or company.</p>
      {error && <p className="problem" role="alert">{error}</p>}
    </div>
  );
}
