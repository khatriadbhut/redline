import type { ReactNode } from "react";
import type { BillResult } from "@/lib/engine/types";
import { Bill } from "./Bill";
import { Headline } from "./Headline";
import { JobDetails } from "./JobDetails";
import { LeverChart } from "./LeverChart";

interface BillViewProps {
  result: BillResult;
  /** Sits right under the headline, because that is the moment someone wants to pass it on. */
  actions: ReactNode;
  /** The last thing on the page: an offer for the owner, an invitation for a visitor. */
  ending: ReactNode;
}

/** The whole result, used by the private page and the shared one. */
export function BillView({ result, actions, ending }: BillViewProps) {
  return (
    <>
      <section className="block result-head">
        <Headline result={result} />
        {actions}
      </section>
      <section className="block" aria-label="The bill">
        <Bill result={result} marking />
      </section>
      {result.monthlySavings >= 1 && <LeverChart result={result} />}
      <JobDetails rows={result.lines} />
      {ending}
    </>
  );
}
