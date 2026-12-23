import type { ReactNode } from "react";
import type { BillResult } from "@/lib/engine/types";
import { Footer } from "../Chrome";
import { BillJobs } from "./Jobs";
import { LeverChart } from "./LeverChart";
import { Verdict } from "./Verdict";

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
      <Verdict result={result} actions={actions} />
      <BillJobs rows={result.lines} />
      {result.monthlySavings >= 1 && <LeverChart result={result} />}
      {ending}
      <Footer />
    </>
  );
}
