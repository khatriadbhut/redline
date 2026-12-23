import type { ReactNode } from "react";
import type { BillResult } from "@/lib/engine/types";
import { dollars } from "@/lib/format";
import { LeadForm } from "./LeadForm";

/** What we offer depends on what we found: a call, a saved copy, or a note when prices change. */
export function NextSteps({ result }: { result: BillResult }) {
  const lines = result.lines.map((l) => l.line);
  const offer = (title: ReactNode, words: ReactNode, form: ReactNode, loud = false) => (
    <section className={`band offer${loud ? " loud" : ""}`}>
      <div>
        <h2>{title}</h2>
        <p>{words}</p>
      </div>
      {form}
    </section>
  );

  if (result.verdict === "efficient") {
    return offer(
      "Hear when prices drop",
      "We'll write when a new price would change this bill, and at no other time.",
      <LeadForm lines={lines} kind="price_alert" button="Tell me" />,
    );
  }
  if (result.verdict === "large") {
    return offer(
      <>Meterline can make it {dollars(result.optimisedMonthly - result.committedExtra)}</>,
      <>
        Commit to a volume and Meterline sells the same models at 20% below list price. That&rsquo;s another {dollars(result.committedExtra)} a
        month off what&rsquo;s left, and it isn&rsquo;t in the savings above.
      </>,
      <LeadForm lines={lines} kind="report" offerCall button="Email me this bill" />,
      true,
    );
  }
  return offer("Keep a copy", "We'll email you a link to this bill.", <LeadForm lines={lines} kind="report" button="Email me this bill" />);
}
