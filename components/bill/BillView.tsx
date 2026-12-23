import type { ReactNode } from "react";
import type { BillResult } from "@/lib/engine/types";
import { overkillPercent } from "@/lib/words";
import { Footer } from "../Chrome";
import { BillJobs } from "./Jobs";
import { LeverChart } from "./LeverChart";
import { Verdict } from "./Verdict";

interface BillViewProps {
  result: BillResult;
  /** Sits right under the dial, because that is the moment someone wants to pass it on. */
  actions: ReactNode;
  /** The last thing on the page: an offer for the owner, an invitation for a visitor. */
  ending: ReactNode;
}

/** The whole result, used by the private page and the shared one. */
export function BillView({ result, actions, ending }: BillViewProps) {
  return (
    <>
      <div className="result">
        <h1>{result.verdict === "efficient" ? "Your bill is fine" : `${overkillPercent(result.currentMonthly, result.optimisedMonthly)}% of this bill is overkill`}</h1>
        <Verdict result={result} actions={actions} />
        <section className="result-jobs" aria-label="Your jobs">
          <BillJobs rows={result.lines} />
          <p className="small"><b className="key">Black</b> is what the job needs. <b className="key extra">Orange</b> is extra. Tap a job to see why.</p>
        </section>
      </div>
      {result.monthlySavings >= 1 && <LeverChart result={result} />}
      {ending}
      <Footer />
    </>
  );
}
