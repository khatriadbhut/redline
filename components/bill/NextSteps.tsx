import type { BillResult } from "@/lib/engine/types";
import { dollars } from "@/lib/format";
import { LeadForm } from "./LeadForm";

/** What we offer depends on what we found: a call, a saved copy, or a note when prices change. */
export function NextSteps({ result }: { result: BillResult }) {
  const lines = result.lines.map((l) => l.line);

  if (result.verdict === "efficient") {
    return (
      <section className="block two">
        <div>
          <h2>Hear when prices drop</h2>
          <p>Leave an email and we&rsquo;ll write when a new price would change this bill, and at no other time.</p>
        </div>
        <LeadForm lines={lines} kind="price_alert" button="Tell me when prices drop" />
      </section>
    );
  }
  if (result.verdict === "large") {
    return (
      <section className="block two meterline" aria-labelledby="meterline-title">
        <div>
          <h2 id="meterline-title">Meterline can bring it down to {dollars(result.optimisedMonthly - result.committedExtra)}</h2>
          <p>
            Meterline sells the same model capacity for 20% below list price when you commit to a volume. That&rsquo;s another{" "}
            {dollars(result.committedExtra)} a month off what&rsquo;s left of this bill. Its gateway also sends each request to the cheapest
            model that can handle it, so you don&rsquo;t have to build the routing.
          </p>
          <p className="soft">The 20% isn&rsquo;t in any of the savings above.</p>
        </div>
        <LeadForm lines={lines} kind="report" offerCall button="Send my report and set up a call" />
      </section>
    );
  }
  return (
    <section className="block two">
      <div>
        <h2>Keep a copy</h2>
        <p>We&rsquo;ll email you a link to this bill.</p>
      </div>
      <LeadForm lines={lines} kind="report" button="Email me this bill" />
    </section>
  );
}
