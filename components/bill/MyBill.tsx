"use client";

import Link from "next/link";
import { useMemo } from "react";
import { checkDraft } from "@/lib/draft";
import { optimiseBill } from "@/lib/engine/optimise";
import { useDraft, useReady } from "../useDraft";
import { BillView } from "./BillView";
import { NextSteps } from "./NextSteps";
import { Share } from "./Share";

export function MyBill() {
  const draft = useDraft();
  const ready = useReady();
  const result = useMemo(() => {
    const check = checkDraft(draft);
    return check.ok ? optimiseBill(check.lines) : null;
  }, [draft]);

  if (!ready) return <section className="block"><p>Working out your bill.</p></section>;
  if (!result) {
    return (
      <section className="block prose">
        <h1 className="page-title">There&rsquo;s no bill here yet</h1>
        <p>Add at least one job with its monthly requests, and we&rsquo;ll mark it up.</p>
        <p><Link className="button" href="/#lines">Add a job</Link></p>
      </section>
    );
  }
  return <BillView result={result} actions={<Share result={result} />} ending={<NextSteps result={result} />} />;
}
