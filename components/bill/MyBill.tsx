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

  if (!ready) return <div className="step" aria-busy="true"><p className="lede">Working out your bill</p></div>;
  if (!result) {
    return (
      <div className="step">
        <h1>No bill yet</h1>
        <p className="lede">Tell us about one job and we&rsquo;ll price it.</p>
        <div className="go"><Link className="button" href="/start">Start</Link></div>
      </div>
    );
  }
  return <BillView result={result} actions={<Share result={result} />} ending={<NextSteps result={result} />} />;
}
